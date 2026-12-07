import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import * as yaml from 'js-yaml'
import { describe, expect, it } from 'vitest'

function evaluateRunsOn(selector: unknown, context: Record<string, unknown>): unknown {
  if (typeof selector !== 'string') throw new TypeError('Runner selector must be a string')
  return runInNewContext(selector.trim().slice(3, -2), context, { timeout: 1000 })
}

const root = resolve(import.meta.dirname, '..')
const runnerPrivatePnpmDestination = /^\$\{\{ runner\.temp \}\}\/setup-pnpm-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}$/

describe('CI workflow', () => {
  it('keeps at most sixteen worker jobs active across PR workflows', () => {
    const ci = loadWorkflow('.github/workflows/ci.yml')
    const compatibility = workflowJob(ci, 'node-compat')
    if (!isRecord(ci.jobs)
      || !isRecord(compatibility.strategy)) {
      throw new TypeError('CI must define jobs and compatibility scheduling')
    }
    const compatibilityLimit = compatibility.strategy['max-parallel']
    if (typeof compatibilityLimit !== 'number') {
      throw new TypeError('CI requires a numeric compatibility limit')
    }
    expect(Number.isInteger(compatibilityLimit)).toBe(true)
    expect(compatibilityLimit).toBeGreaterThan(0)
    expect(compatibility.strategy).toMatchObject({
      'fail-fast': false,
      matrix: { include: [{ node: '24.22.3' }, { node: 26 }] },
    })
    expect(workflowJob(ci, 'all-checks-passed').needs).toContain('node-compat')
    // The web snapshot shards are the only other matrix: one job, one runner per shard.
    const webSnapshot = workflowJob(ci, 'node-24-web-snapshot')
    expect(webSnapshot.strategy).toEqual({ 'fail-fast': false, matrix: { shard: [1, 2] } })
    const webSnapshotShards = isRecord(webSnapshot.strategy) && isRecord(webSnapshot.strategy.matrix)
      && Array.isArray(webSnapshot.strategy.matrix.shard) ? webSnapshot.strategy.matrix.shard.length : 0
    // Coverage runs two instrumented file shards as one matrix; its report job
    // starts only after both finish.
    const coverage = workflowJob(ci, 'node-24-coverage')
    expect(coverage.strategy).toEqual({ 'fail-fast': false, matrix: { shard: [1, 2] } })
    expect(coverage.name).toBe('node 24 / coverage ${{ matrix.shard }}/2')
    const coverageLanes = isRecord(coverage.strategy) && isRecord(coverage.strategy.matrix)
      && Array.isArray(coverage.strategy.matrix.shard) ? coverage.strategy.matrix.shard.length : 0
    expect(coverageLanes).toBe(2)
    expect(workflowJob(ci, 'node-24-coverage-report').needs).toBe('node-24-coverage')
    // The merge is CPU- and heap-bound; it runs on 8-vCPU pools.
    const reportRunner = String(workflowJob(ci, 'node-24-coverage-report')['runs-on'])
    expect(reportRunner).toContain("'blacksmith-8vcpu-ubuntu-2404'")
    expect(reportRunner).toContain("'dsh-ubuntu-24-04-8core'")
    // The two benchmark phases run as one matrix; their report job renders after them.
    const bench = workflowJob(ci, 'node-24-bench')
    expect(bench.strategy).toEqual({
      'fail-fast': false,
      matrix: { include: [{ shard: 1, phase: 'first' }, { shard: 2, phase: 'last' }] },
    })
    const benchPhases = isRecord(bench.strategy) && isRecord(bench.strategy.matrix)
      && Array.isArray(bench.strategy.matrix.include) ? bench.strategy.matrix.include.length : 0
    expect(workflowJob(ci, 'node-24-bench-report').needs).toBe('node-24-bench')
    const ordinaryJobs = Object.entries(ci.jobs)
      .filter(([name]) => !['node-compat', 'all-checks-passed', 'node-24-web-snapshot', 'node-24-coverage', 'node-24-coverage-report', 'node-24-bench', 'node-24-bench-report'].includes(name))
    for (const [name, job] of ordinaryJobs) {
      if (!isRecord(job)) throw new TypeError(`${name} must define a job`)
      expect(job).not.toHaveProperty('strategy')
      expect(job).not.toHaveProperty('uses')
    }
    // The workflow carries no reusable caller or a nested matrix besides the measured lanes.
    for (const [name, job] of ordinaryJobs) {
      if (!isRecord(job)) throw new TypeError(`${name} must define a job`)
      expect(job).not.toHaveProperty('strategy')
      expect(job).not.toHaveProperty('uses')
    }

    // The lint lane owns its own runner, so it raises the ceiling by one; the
    // self-hosted failover pool is still admitted only up to its own limit.
    // The build job finishes before its downstream jobs start, so the
    // static count overstates the peak by one. Coverage counts its two
    // shards and the benchmarks their two phases; the coverage and benchmark
    // report jobs start after them and are not counted.
    const linuxActive = ordinaryJobs.length + webSnapshotShards + coverageLanes + benchPhases
    expect(linuxActive + compatibilityLimit + 1).toBeLessThanOrEqual(16)
  })

  it('keeps required PR verdicts covering runtime jobs', () => {
    const verdicts = [
      ['ci.yml', 'all-checks-passed'],
    ] as const
    const blocking: string[] = []
    for (const [file, name] of verdicts) {
      const workflow = loadWorkflow('.github/workflows/' + file)
      const verdict = workflowJob(workflow, name)
      if (!isRecord(workflow.jobs) || !Array.isArray(verdict.needs)) {
        throw new TypeError(`${file} must define jobs and the ${name} verdict needs`)
      }
      const jobs = workflow.jobs
      expect(verdict.needs.every(id => typeof id === 'string' && id in jobs)).toBe(true)
      blocking.push(...(verdict.needs as string[]))
    }
    // A job the verdict does not list must be needed by one it lists: a failed
    // coverage shard skips its report job, and the verdict fails on a skip.
    const ci = loadWorkflow('.github/workflows/ci.yml')
    if (!isRecord(ci.jobs)) throw new TypeError('ci.yml must define jobs')
    const covered = new Set<string>()
    const visit = (id: string): void => {
      if (covered.has(id)) return
      covered.add(id)
      const needs = workflowJob(ci, id).needs
      for (const need of Array.isArray(needs) ? needs : typeof needs === 'string' ? [needs] : []) {
        if (typeof need === 'string') visit(need)
      }
    }
    for (const id of workflowJob(ci, 'all-checks-passed').needs as string[]) visit(id)
    // The benchmark report only renders results; node-24-bench owns the verdict.
    const bookkeeping = ['all-checks-passed', 'node-24-bench-report']
    expect(Object.keys(ci.jobs).filter(id => !bookkeeping.includes(id) && !covered.has(id))).toEqual([])
    expect(blocking).not.toContain('node-24-bench-report')
    expect(blocking).not.toContain('node-24-coverage')
    // Every blocking lane must contribute to a branch-protection verdict.
    expect(blocking.sort()).toEqual([
      'node-24',
      'node-24-bench',
      'node-24-build',
      'node-24-consumers',
      'node-24-coverage-report',
      'node-24-lint',
      'node-24-web-snapshot',
      'node-compat',
    ])
  })

  it('retains aggregate diagnostics in required builds and protected publication', () => {
    for (const [file, name, command] of [
      ['ci.yml', 'node-24-build', 'pnpm run check:ci:build'],
      ['ci.yml', 'node-24-consumers', 'pnpm run check:ci:consumers-prebuilt'],
      ['ci.yml', 'node-24-web-snapshot', 'pnpm run check:ci:web-snapshot-prebuilt'],
    ] as const) {
      const job = workflowJob(loadWorkflow('.github/workflows/' + file), name)
      expect(job.steps).toContainEqual(expect.objectContaining({ run: command }))
    }
    for (const [file, command] of [
      ['release-publish.yml', 'pnpm run build:official --serial'],
      ['release-vendor-publish.yml', 'pnpm run build:lib:host'],
    ] as const) {
      expect(workflowJob(loadWorkflow('.github/workflows/' + file), 'pack').steps)
        .toContainEqual(expect.objectContaining({ name: 'Build', run: command }))
    }
    const scripts = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    const hostSteps = scripts.scripts['build:lib:host']!.split(' && ')
    expect(hostSteps[0]).toBe('tsx scripts/compile-referenced-projects.ts host-libraries')
    expect(hostSteps).toContain('node --max-old-space-size=8192 ./node_modules/typescript/bin/tsc -p tsconfig.host.json')
    expect(scripts.scripts['build:lib:client']).toContain('tsc -b tsconfig.client.json')
    expect(scripts.scripts.typecheck).toBe('tsx scripts/build.ts --scope typecheck')
  })

  it('node-24-web-snapshot installs browsers over HTTPS archives while the build output downloads', () => {
    const jobName = 'node-24-web-snapshot'
    const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), jobName)
    if (!Array.isArray(job.steps)) throw new TypeError(`${jobName} must define steps`)
    const names = job.steps.map(step => isRecord(step) ? step.name : undefined)
    const order = ['Install dependencies and prepare bubblewrap', 'Use HTTPS for Ubuntu archives',
      'Start Playwright browser install', 'Download build output', 'Unpack build output',
      'Wait for Playwright browsers', 'Run web browser snapshot shard'].map(name => names.indexOf(name))
    expect(order).not.toContain(-1)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(isRecord(job.env) && 'DSH_CI_PLAYWRIGHT_INSTALL' in job.env).toBe(false)
    const start: unknown = job.steps.find(step => isRecord(step) && step.name === 'Start Playwright browser install')
    if (!isRecord(start) || !isRecord(start.env)) throw new TypeError('the Playwright install step must define env')
    expect(String(start.env.PLAYWRIGHT_INSTALL_MODE)).toContain("&& 'browsers' || 'with-deps'")
    expect(String(start.run)).toContain('exec playwright install "${deps[@]}" chromium webkit')
  })

  it('writes the web snapshot shard shares once for every shard', () => {
    const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24-web-snapshot')
    expect(job.name).toBe('node 24 / web snapshots ${{ matrix.shard }}/2')
    expect(job.env).toMatchObject({ DSH_WEB_SNAPSHOT_SHARD: '${{ matrix.shard }}/2', DSH_WEB_SNAPSHOT_SHARD_SHARES: '0.54,0.46' })
  })

  it('builds the Linux Office runtime beside the consumer gates and fails on its status', () => {
    const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24-consumers')
    if (!Array.isArray(job.steps)) throw new TypeError('node-24-consumers must define steps')
    const names = job.steps.map(step => isRecord(step) ? step.name : undefined)
    expect(names.slice(-3)).toEqual(['Start the Linux Office runtime build', 'Run compatibility, snapshot, and artifact gates', 'Wait for the Linux Office runtime'])
    expect(job.steps.at(-1)).toMatchObject({ if: "${{ !cancelled() && steps.office-runtime.outcome == 'success' }}" })
    const start: unknown = job.steps.at(-3)
    if (!isRecord(start)) throw new TypeError('the Office runtime step must be a mapping')
    expect(start.id).toBe('office-runtime')
    expect(String(start.run)).toContain('pnpm run prepare:primary-runtime --target linux-x64')
  })

  it('selects artifact builds only for PR release and API rehearsals', () => {
    const official = "${{ github.event_name == 'pull_request' && 'pnpm run build:artifacts --profile official' || 'pnpm run build:official' }}"
    const vendor = "${{ github.event_name == 'pull_request' && 'pnpm exec tsx scripts/compile-referenced-projects.ts host-libraries' || 'pnpm run build:lib:host' }}"
    for (const [file, jobName, expected] of [
      ['release.yml', 'pack', official],
      ['release-vendor.yml', 'pack', vendor],
      ['e2e.yml', 'e2e', official],
    ] as const) {
      const job = workflowJob(loadWorkflow('.github/workflows/' + file), jobName)
      if (!Array.isArray(job.steps)) throw new TypeError(`${jobName} must define steps`)
      const step = job.steps.filter(isRecord).find(candidate => typeof candidate.run === 'string'
        && (candidate.run.includes('build:artifacts') || candidate.run.includes('host-libraries')))
      expect(step?.run).toBe(expected)
      for (const event of ['pull_request', 'push', 'workflow_dispatch']) {
        const expression = expected.slice('${{ '.length, -' }}'.length)
        const selected: unknown = runInNewContext(expression, { github: { event_name: event } }, { timeout: 1000 })
        expect(selected).toBe(event === 'pull_request'
          ? file === 'release-vendor.yml'
            ? 'pnpm exec tsx scripts/compile-referenced-projects.ts host-libraries'
            : 'pnpm run build:artifacts --profile official'
          : file === 'release-vendor.yml' ? 'pnpm run build:lib:host' : 'pnpm run build:official')
      }
    }
  })

  it('prepares confinement before Node compatibility smokes', () => {
    const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-compat')
    if (!Array.isArray(job.steps)) throw new TypeError('Node compatibility job must define steps')
    const steps = job.steps.filter(isRecord)
    const preparation = steps.findIndex(step => step.run === 'bash scripts/prepare-ci-bubblewrap.sh')
    const smoke = steps.findIndex(step => step.run === 'pnpm run check:node-compat')
    expect(preparation).toBeGreaterThanOrEqual(0)
    expect(smoke).toBeGreaterThan(preparation)
    expect(steps[preparation]).not.toHaveProperty('continue-on-error', true)
  })

  it.each(['ci.yml', 'ci-master.yml', 'e2e.yml', 'sandbox.yml', 'release.yml', 'release-vendor.yml'])(
    '%s cancels superseded validation runs without crossing workflow or ref boundaries', (name) => {
      const workflow = loadWorkflow('.github/workflows/' + name)
      expect(workflow.concurrency).toEqual({
        group: '${{ github.workflow }}-${{ github.ref }}',
        'cancel-in-progress': true,
      })
    },
  )

  it('does not cancel protected publication or deployment transactions', () => {
    for (const name of ['release-publish.yml', 'release-vendor-publish.yml']) {
      const publish = workflowJob(loadWorkflow('.github/workflows/' + name), 'publish')
      expect(publish.concurrency).toMatchObject({ 'cancel-in-progress': false })
    }
    for (const name of ['node-addon-system-release.yml']) {
      expect(loadWorkflow('.github/workflows/' + name).concurrency).toMatchObject({ 'cancel-in-progress': false })
    }
  })

  it('restores Linux coverage timings on the shards and saves the merged timings only from the report job', () => {
    const ci = loadWorkflow('.github/workflows/ci.yml')
    const prefix = "coverage-times-Linux-${{ runner.environment }}-${{ vars.DSH_CI_FAILOVER_LINUX || 'enterprise' }}-"
    const key = prefix + '${{ github.run_id }}-${{ github.run_attempt }}'
    const stepsOf = (jobName: string): Record<string, unknown>[] => {
      const job = workflowJob(ci, jobName)
      if (!Array.isArray(job.steps)) throw new TypeError(`${jobName} must define steps`)
      return job.steps.filter(isRecord)
    }
    const lanes = stepsOf('node-24-coverage')
    const restore = lanes.findIndex(step => step.name === 'Restore coverage duration history')
    expect(restore).toBeGreaterThan(lanes.findIndex(step => step.uses === 'actions/checkout@v7.0.1'))
    expect(lanes.findIndex(step => step.run === 'pnpm run check:ci:coverage-shard')).toBeGreaterThan(restore)
    expect(lanes[restore]).toMatchObject({
      uses: 'actions/cache/restore@v6.1.0',
      with: { path: '.coverage-times.json', key, 'restore-keys': `${prefix}\n` },
    })
    expect(lanes.filter(step => isRecord(step.with) && step.with.path === '.coverage-times.json' && step.uses === 'actions/cache/save@v6.1.0')).toEqual([])
    const report = stepsOf('node-24-coverage-report')
    const merge = report.findIndex(step => step.run === 'pnpm run test:coverage:merge-shards "$RUNNER_TEMP/coverage-shards"')
    expect(report[merge]).toMatchObject({ env: { NODE_OPTIONS: '--max-old-space-size=4096' } })
    expect(lanes.find(step => step.name === 'Upload coverage shard blobs')).toMatchObject({ with: { overwrite: true } })
    const save = report.findIndex(step => step.name === 'Save coverage duration history')
    expect(merge).toBeGreaterThan(report.findIndex(step => step.uses === 'actions/download-artifact@v8.0.1'))
    expect(save).toBeGreaterThan(merge)
    expect(report[save]).toMatchObject({
      uses: 'actions/cache/save@v6.1.0',
      if: '${{ !cancelled() }}',
      with: { path: '.coverage-times.json', key },
    })
  })

  it('isolates every pnpm action setup destination per runner', () => {
    const files = ['.github/workflows/ci.yml', '.github/workflows/ci-master.yml']
    const setups: Array<{ jobName: string; step: unknown }> = []
    for (const file of files) {
      const workflow: unknown = yaml.load(readFileSync(resolve(root, file), 'utf8'))
      if (!isRecord(workflow) || !isRecord(workflow.jobs)) throw new TypeError(`${file} must define jobs`)
      for (const [jobName, job] of Object.entries(workflow.jobs)) {
        if (!isRecord(job) || !Array.isArray(job.steps)) continue
        for (const step of job.steps) {
          if (!isRecord(step) || typeof step.uses !== 'string' || !step.uses.startsWith('pnpm/action-setup@')) continue
          setups.push({ jobName, step })
        }
      }
    }

    expect(setups.length).toBeGreaterThan(0)
    for (const { jobName, step } of setups) {
      const stepDest = (step as { with?: { dest?: unknown } }).with?.dest
      expect(typeof stepDest, `${jobName} must use a runner-and-run-private pnpm destination`).toBe('string')
      expect(stepDest as string).toMatch(runnerPrivatePnpmDestination)
    }
  })

  it.each(['node-24', 'node-24-coverage', 'node-24-coverage-report', 'node-24-build', 'node-24-consumers', 'node-24-web-snapshot'])(
    '%s keeps tool and fixture temporary files under runner cleanup',
    (jobName) => {
      const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), jobName)
      if (!Array.isArray(job.steps)) throw new TypeError(`${jobName} must define steps`)
      expect(job.steps[0]).toEqual({
        name: 'Use runner-owned temporary storage',
        run: [
          'echo "TMPDIR=${{ runner.temp }}" >> "$GITHUB_ENV"',
          ...(jobName === 'node-24-web-snapshot'
            ? ['echo "PLAYWRIGHT_BROWSERS_PATH=${RUNNER_TEMP%/*}/ms-playwright" >> "$GITHUB_ENV"']
            : []),
          '',
        ].join('\n'),
      })
      if (jobName === 'node-24-web-snapshot') {
        const browserCache: unknown = job.steps.find(step => isRecord(step) && isRecord(step.with)
          && step.with.path === '${{ env.PLAYWRIGHT_BROWSERS_PATH }}')
        expect(browserCache).toMatchObject({ uses: 'actions/cache/restore@v6.1.0' })
      }
      const store: unknown = job.steps.find(step => isRecord(step) && step.name === 'Configure pnpm store path')
      expect(store).toMatchObject({
        run: [
          'store_root="$HOME/.local/share/pnpm/store"',
          'echo "PNPM_CONFIG_STORE_DIR=$store_root" >> "$GITHUB_ENV"',
          'store_path=$(PNPM_CONFIG_STORE_DIR="$store_root" pnpm store path --silent)',
          'echo "path=$store_path" >> "$GITHUB_OUTPUT"',
          '',
        ].join('\n'),
      })
      for (const step of job.steps) {
        if (isRecord(step) && isRecord(step.env)) {
          expect(step.env.TMPDIR).toBeUndefined()
          expect(step.env.npm_config_cache).toBeUndefined()
        }
      }
    },
  )

  it('runs the darwin unit parity inventory at the coverage lanes\' test budget', () => {
    const coverage = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24-coverage')
    if (!isRecord(coverage.env) || typeof coverage.env.DSH_COVERAGE_TEST_TIMEOUT_MS !== 'string') {
      throw new TypeError('node-24-coverage must grant DSH_COVERAGE_TEST_TIMEOUT_MS')
    }
    const unitDarwin = workflowJob(loadWorkflow('.github/workflows/sandbox.yml'), 'unit-darwin')
    if (!Array.isArray(unitDarwin.steps)) throw new TypeError('unit-darwin job must define steps')
    const unit = unitDarwin.steps.filter(isRecord).find(step => step.name === 'Unit tests (darwin parity)')
    // The whole unit inventory on a shared macos-latest runner pays the same
    // scheduling delay the coverage lanes absorb; the ci-unit aggregate is the
    // `pnpm run test` path that consumes the variable, and the value is the
    // coverage lane's so the two budget classes cannot drift apart.
    expect(unit).toMatchObject({
      run: 'pnpm run check:ci:unit',
      env: { DSH_COVERAGE_TEST_TIMEOUT_MS: coverage.env.DSH_COVERAGE_TEST_TIMEOUT_MS },
    })
  })

  it('gates standalone keyless blacksmith jobs and benchmark tiers on the failover variables', () => {
    const expectedFilenames = workflowJob(loadWorkflow('.github/workflows/expected-filenames.yml'), 'expected-filenames')
    const sandbox = workflowJob(loadWorkflow('.github/workflows/sandbox.yml'), 'sandbox-e2e')
    expect(expectedFilenames['runs-on']).toContain('DSH_CI_FAILOVER_LINUX')
    expect(expectedFilenames['runs-on']).toContain("== 'blacksmith'")
    expect(expectedFilenames['runs-on']).toContain('blacksmith-4vcpu-ubuntu-2404')
    expect(expectedFilenames['runs-on']).toContain("'ubuntu-latest'")
    expect(sandbox['runs-on']).toContain("matrix.runner == 'bwrap'")
    expect(sandbox['runs-on']).toContain('DSH_CI_FAILOVER_LINUX')
    expect(sandbox['runs-on']).toContain('blacksmith-4vcpu-ubuntu-2404')
    for (const name of ['larger-runner-benchmark', 'consolidated-runner-benchmark'] as const) {
      const benchmark = workflowJob(loadWorkflow('.github/workflows/ci-master.yml'), name)
      if (!isRecord(benchmark.strategy) || !isRecord(benchmark.strategy.matrix) || !Array.isArray(benchmark.strategy.matrix.include)) {
        throw new TypeError(`${name} must define a matrix include list`)
      }
      expect(benchmark['runs-on']).toContain('matrix.blacksmith')
      expect(benchmark['runs-on']).toContain('DSH_CI_FAILOVER_LINUX')
      for (const row of benchmark.strategy.matrix.include as Array<Record<string, string>>) {
        expect(typeof row.blacksmith, `${name} ${row.cores}-core row must declare a blacksmith label`).toBe('string')
        if (row.cores === '64' || row.cores === '96') {
          expect(row.blacksmith, `${name} ${row.cores}-core row has no Blacksmith tier`).toBe('')
        } else {
          expect(row.blacksmith).toContain(`blacksmith-${row.cores}vcpu`)
        }
      }
    }
  })

  it('runs required benchmarks on a four-vCPU Blacksmith runner and falls back to hosted Linux', () => {
    const workflow = loadWorkflow('.github/workflows/ci.yml')
    const benchmark = workflowJob(workflow, 'node-24-bench')
    const aggregate = workflowJob(workflow, 'all-checks-passed')

    // The shared self-hosted pool is not an idle runner, so only the
    // Blacksmith leg moves the benchmarks off hosted Linux.
    expect(evaluateRunsOn(benchmark['runs-on'], { vars: { DSH_CI_FAILOVER_LINUX: 'blacksmith' } }))
      .toBe('blacksmith-4vcpu-ubuntu-2404')
    for (const mode of ['', 'selfhosted', 'unexpected']) {
      expect(evaluateRunsOn(benchmark['runs-on'], { vars: { DSH_CI_FAILOVER_LINUX: mode } })).toBe('ubuntu-24.04')
    }
    expect(JSON.stringify(benchmark.steps)).not.toContain('DSH_CI_FAILOVER_LINUX')
    // Benchmarks are a required gate for every trigger, not a pull-request-only
    // check; a push or dispatch must validate the same budgets.
    expect(benchmark.if).toBeUndefined()
    expect(benchmark.needs).toBe('node-24-build')
    expect(benchmark['continue-on-error']).toBeUndefined()
    expect(aggregate.needs).toContain('node-24-bench')

    // The report job renders on a small hosted runner and installs nothing.
    const report = workflowJob(workflow, 'node-24-bench-report')
    expect(evaluateRunsOn(report['runs-on'], { vars: { DSH_CI_FAILOVER_LINUX: 'blacksmith' } }))
      .toBe('blacksmith-2vcpu-ubuntu-2404')
    for (const mode of ['', 'selfhosted', 'unexpected']) {
      expect(evaluateRunsOn(report['runs-on'], { vars: { DSH_CI_FAILOVER_LINUX: mode } })).toBe('ubuntu-latest')
    }
    // The report still renders after a failing benchmark, on every trigger.
    expect(report.if).toBe('${{ !cancelled() }}')
    expect(JSON.stringify(report.steps)).not.toContain('pnpm install')
  })

  it('runs every gate job and step on pull requests, main pushes, and manual dispatch', () => {
    const workflow = loadWorkflow('.github/workflows/ci.yml')
    if (!isRecord(workflow.jobs)) throw new TypeError('ci.yml must define jobs')
    // The branch-protection verdict exists only for pull requests; the report
    // keeps its !cancelled() guard so a failed benchmark still renders.
    const bookkeeping = new Map<string, unknown>([
      ['all-checks-passed', "${{ !cancelled() && github.event_name == 'pull_request' }}"],
      ['node-24-bench-report', '${{ !cancelled() }}'],
    ])
    // The whitespace step deliberately skips a dispatch, which has no range.
    const eventConditionException = 'Check whitespace in the change range'
    for (const [name, job] of Object.entries(workflow.jobs)) {
      if (!isRecord(job)) throw new TypeError(`${name} must define a job`)
      if (!bookkeeping.has(name)) {
        // An event predicate on a gate job would silently leave a main push or
        // manual dispatch unvalidated.
        expect(job.if, `${name} must run on every trigger`).toBeUndefined()
      }
      for (const step of Array.isArray(job.steps) ? job.steps : []) {
        if (!isRecord(step) || step.name === eventConditionException) continue
        if (typeof step.if === 'string') {
          // A step-level event predicate can skip a gate inside an
          // unconditional job; only the whitespace exception may carry one.
          expect(step.if, `${name} / ${String(step.name ?? step.uses)} must not gate on the event`).not.toContain('event_name')
        }
      }
    }
    for (const [name, condition] of bookkeeping) {
      expect(workflowJob(workflow, name).if).toBe(condition)
    }
  })

  it('always restores the hosted benchmark pnpm cache', () => {
    const benchmark = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24-bench')
    if (!Array.isArray(benchmark.steps)) throw new TypeError('benchmark job must define steps')
    const caches = benchmark.steps.filter(step => isRecord(step) && step.uses === 'actions/cache/restore@v6.1.0')

    expect(caches).toHaveLength(1)
    expect(caches[0]).not.toHaveProperty('if')
    expect(caches[0]).toMatchObject({
      with: {
        path: '${{ steps.pnpm-store.outputs.path }}',
        key: "${{ runner.os }}-node-${{ env.PRIMARY_NODE_VERSION }}-pnpm-${{ hashFiles('pnpm-lock.yaml') }}",
      },
    })
  })

  it('bounds each benchmark phase job to twenty minutes and runs it on the restored shared build', () => {
    const benchmark = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24-bench')
    if (!Array.isArray(benchmark.steps)) throw new TypeError('benchmark job must define steps')
    const steps = benchmark.steps.filter(isRecord)
    const index = (name: string): number => steps.findIndex(step => step.name === name)

    expect(benchmark['timeout-minutes']).toBe(20)
    expect(benchmark.steps).toContainEqual({
      name: 'Run performance benchmarks',
      env: { DSH_GATE_VERBOSE: '1' },
      run: 'pnpm run check:ci:bench-prebuilt',
    })
    expect(steps[index('Download build output')]).toMatchObject({ uses: 'actions/download-artifact@v8.0.1', with: { name: 'build-output' } })
    expect(index('Download build output')).toBeGreaterThan(index('Install (immutable)'))
    expect(index('Unpack build output')).toBeGreaterThan(index('Download build output'))
    // A restored addon from another runner pool that does not load is rebuilt here.
    const addon = index('Rebuild the native addon if the restored one does not load')
    expect(addon).toBeGreaterThan(index('Unpack build output'))
    expect(index('Run performance benchmarks')).toBeGreaterThan(addon)
    expect(String(steps[addon]?.run)).toContain('process.dlopen({ exports: {} }, process.argv[1])')
    expect(String(steps[addon]?.run)).toContain('pnpm run build:native-system')
    expect(String(steps[index('Unpack build output')]?.run)).toContain('tar -xmf -')
  })

  it('uploads the results of each phase and publishes one scaled report even when a budget fails', () => {
    const workflow = loadWorkflow('.github/workflows/ci.yml')
    const benchmark = workflowJob(workflow, 'node-24-bench')
    const report = workflowJob(workflow, 'node-24-bench-report')
    if (!Array.isArray(benchmark.steps) || !Array.isArray(report.steps)) throw new TypeError('benchmark jobs must define steps')

    expect(benchmark.steps).toContainEqual({
      name: 'Upload benchmark results',
      if: '${{ !cancelled() }}',
      uses: 'actions/upload-artifact@v7.0.1',
      with: {
        name: 'benchmark-results-${{ matrix.shard }}',
        path: 'benchmarks/.dsh-report/',
        'include-hidden-files': true,
        'if-no-files-found': 'warn',
        'retention-days': 7,
        overwrite: true,
      },
    })
    const uploadIndex = benchmark.steps.findIndex(step => isRecord(step) && step.name === 'Upload benchmark results')
    const benchmarkIndex = benchmark.steps.findIndex(step => isRecord(step) && step.name === 'Run performance benchmarks')
    expect(uploadIndex).toBeGreaterThan(benchmarkIndex)

    const steps = report.steps.filter(isRecord)
    const download = steps.findIndex(step => step.name === 'Download benchmark results')
    const render = steps.findIndex(step => step.name === 'Render scaled benchmark report')
    const publish = steps.findIndex(step => step.name === 'Upload scaled benchmark report')
    expect(steps[download]).toMatchObject({ with: { pattern: 'benchmark-results-*' } })
    expect(String(steps[render]?.run)).toContain('node scripts/render-benchmark-report.ts benchmarks/.dsh-report')
    expect(render).toBeGreaterThan(download)
    expect(publish).toBeGreaterThan(render)
    expect(steps[publish]).toEqual({
      name: 'Upload scaled benchmark report',
      if: '${{ !cancelled() }}',
      uses: 'actions/upload-artifact@v7.0.1',
      with: {
        name: 'benchmark-report',
        path: 'benchmarks/.dsh-report/',
        'include-hidden-files': true,
        'if-no-files-found': 'warn',
        'retention-days': 7,
      },
    })
  })

  it('cancels superseded master runs without changing the post-merge job inventory', () => {
    const workflow = loadWorkflow('.github/workflows/ci-master.yml')
    const prWorkflow = loadWorkflow('.github/workflows/ci.yml')
    if (!isRecord(workflow.jobs) || !isRecord(workflow.concurrency)) {
      throw new TypeError('ci-master workflow must define jobs and a workflow-level concurrency block')
    }
    if (!isRecord(prWorkflow.jobs)) {
      throw new TypeError('ci workflow must define jobs')
    }

    expect(workflow.concurrency).toEqual({
      group: '${{ github.workflow }}-${{ github.ref }}',
      'cancel-in-progress': true,
    })
    expect(prWorkflow.concurrency).toEqual(workflow.concurrency)

    // The exact event sets are what keep master-only jobs out of the PR check
    // panel: ci-master triggers only on push(master) + workflow_dispatch and
    // never on pull_request; ci.yml runs pull requests plus main pushes and
    // manual dispatch. Assert the full sets so losing the wrong event, or
    // gaining an extra one, fails.
    if (!isRecord(workflow.on) || !isRecord(prWorkflow.on)) {
      throw new TypeError('both CI workflows must define on')
    }
    expect(Object.keys(workflow.on).sort()).toEqual(['push', 'workflow_dispatch'])
    expect(Object.keys(prWorkflow.on)).toEqual(['pull_request', 'push', 'workflow_dispatch'])
    expect(prWorkflow.on.push).toEqual({ branches: ['main'] })
    expect(prWorkflow.on.workflow_dispatch).toBeNull()
    const sandbox = loadWorkflow('.github/workflows/sandbox.yml')
    if (!isRecord(sandbox.on)) throw new TypeError('sandbox workflow must define on')
    expect(Object.keys(sandbox.on)).toEqual(['push', 'workflow_dispatch'])
    expect(sandbox.on.push).toEqual({ branches: ['main'] })
    expect(sandbox.on.workflow_dispatch).toBeNull()
    // Drills share the parent run’s supersession policy.
    for (const name of ['serial-linux-selfhosted']) {
      const job = workflow.jobs[name]
      if (!isRecord(job)) throw new TypeError(`${name} must be defined`)
      expect(job.concurrency).toBeUndefined()
      // Standby drills remain post-merge work, but share run cancellation.
      expect(job.if).toBe("github.event_name == 'push' && github.ref == 'refs/heads/master'")
    }

    // Pin the post-merge runtime and standby inventory.
    const NOT_PUSH_REACHABLE = new Set([
      "github.event_name == 'workflow_dispatch' && inputs.suite == 'larger-runner-benchmark'",
      "github.event_name == 'workflow_dispatch' && inputs.suite == 'consolidated-runner-benchmark'",
    ])
    const pushReachable = Object.entries(workflow.jobs)
      .filter(([, job]) => {
        if (!isRecord(job)) return false
        if (job.if === undefined) return true // unconditional: runs on every event
        if (job.if === false) return false // `if: false` parses as a boolean
        if (typeof job.if !== 'string') return true // unrecognized shape: surface it
        return !NOT_PUSH_REACHABLE.has(job.if.trim())
      })
      .map(([name]) => name)
      .sort()
    expect(pushReachable).toEqual(['serial-linux-selfhosted'])

    // Manual benchmarks retain their bounded fan-out.
    for (const name of ['larger-runner-benchmark', 'consolidated-runner-benchmark']) {
      const job = workflow.jobs[name]
      if (!isRecord(job) || !isRecord(job.strategy)) {
        throw new TypeError(`${name} must define a matrix strategy`)
      }
      expect(job.strategy['max-parallel']).toBe(12)
      expect(job['timeout-minutes']).toBe(15)
    }
  })

  it('redirects the Node compile cache to the data-volume runner temp before the first pnpm call', () => {
    const prWorkflow = loadWorkflow('.github/workflows/ci.yml')
    const masterWorkflow = loadWorkflow('.github/workflows/ci-master.yml')
    const redirectLanes = [
      [prWorkflow, 'node-24'],
      [prWorkflow, 'node-24-coverage'],
      [prWorkflow, 'node-24-coverage-report'],
      [prWorkflow, 'node-24-build'],
      [prWorkflow, 'node-24-consumers'],
      [prWorkflow, 'node-24-web-snapshot'],
      [masterWorkflow, 'serial-linux-selfhosted'],
    ] as const
    for (const [workflow, jobKey] of redirectLanes) {
      const job = workflowJob(workflow, jobKey)
      if (!Array.isArray(job.steps)) throw new TypeError(`${jobKey} must define steps`)
      const redirectStepIndex = job.steps.findIndex((step): step is Record<string, unknown> & { run: string } => (
        isRecord(step) && typeof step.run === 'string'
          && step.run.includes('NODE_COMPILE_CACHE=${{ runner.temp }}/node-compile-cache')
          && step.run.includes('"$GITHUB_ENV"')
      ))
      // Removing this injection would send every pnpm call in the lane (setup,
      // store-path probe, install, and the gate) back to the root partition's
      // /tmp; rationale in
      // .github/workflows/ci.yml.
      expect(redirectStepIndex, `${jobKey} must inject NODE_COMPILE_CACHE into GITHUB_ENV`).toBeGreaterThan(-1)
      const pnpmSetupIndex = job.steps.findIndex((step): step is Record<string, unknown> & { uses: string } => (
        isRecord(step) && typeof step.uses === 'string' && step.uses.includes('pnpm/action-setup')
      ))
      expect(pnpmSetupIndex, `${jobKey} must run pnpm/action-setup`).toBeGreaterThan(-1)
      expect(redirectStepIndex, `${jobKey} must redirect before pnpm/action-setup runs pnpm`).toBeLessThan(pnpmSetupIndex)
    }
  })
})

describe('Runtime and LLM e2e Blacksmith routing', () => {
  it('routes DeepSeek e2e only through the Linux Blacksmith switch', () => {
    const job = workflowJob(loadWorkflow('.github/workflows/e2e.yml'), 'e2e')
    for (const mode of ['', 'selfhosted', 'unexpected', 'blacksmith']) {
      expect(evaluateRunsOn(job['runs-on'], { vars: { DSH_CI_FAILOVER_LINUX: mode, DSH_CI_FAILOVER_WINDOWS: 'blacksmith' } }))
        .toBe(mode === 'blacksmith' ? 'blacksmith-4vcpu-ubuntu-2404' : 'ubuntu-latest')
    }
  })

})

describe('bubblewrap preparation script', () => {
  it('pins bubblewrap to a recorded Launchpad build and excludes Ubuntu pool downloads', () => {
    const script = readFileSync(resolve(root, 'scripts/prepare-ci-bubblewrap.sh'), 'utf8')
    const url = /^readonly BUBBLEWRAP_URL="([^"]+)"$/mu.exec(script)?.[1]

    expect(url).toMatch(
      /^https:\/\/launchpad\.net\/ubuntu\/\+source\/bubblewrap\/[^/]+\/\+build\/\d+\/\+files\/bubblewrap_[^/]+_amd64\.deb$/u,
    )
    // Ubuntu removes superseded versions from its live package pool.
    expect(script).not.toMatch(/https?:\/\/[^/'"\s]+\/ubuntu(?:-ports)?\/pool\//u)
  })

  it('verifies the archive against the pinned digest', () => {
    const script = readFileSync(resolve(root, 'scripts/prepare-ci-bubblewrap.sh'), 'utf8')

    expect(script).toMatch(/^readonly BUBBLEWRAP_SHA256='[0-9a-f]{64}'$/mu)
    expect(script).toContain('acquire_verified_archive "$BUBBLEWRAP_URL" "$BUBBLEWRAP_SHA256" "$archive"')
  })

  // Ephemeral runners share a `~` layout: GitHub-hosted runners and Blacksmith
  // (whose runners register as self-hosted but keep /home/runner as HOME). The
  // in-house `vm-backup` pool keeps `~/.cache` on a different, persistent
  // layout, so lanes that can select it must not restore or save this cache.
  // `ci-master.yml` prepares bubblewrap only on lanes that can select the
  // persistent runners, and the manual benchmark matrix includes their 64/96-core
  // rows, so neither carries cache steps.
  const hostedOnly = "vars.DSH_CI_FAILOVER_LINUX != 'selfhosted' || github.event.pull_request.user.login == 'dependabot[bot]'"
  const cachedJobs = new Map<string, string | undefined>([
    ['ci.yml:node-24-coverage', hostedOnly],
    ['ci.yml:node-24-consumers', hostedOnly],
    ['ci.yml:node-24-web-snapshot', hostedOnly],
    ['ci.yml:node-compat', hostedOnly],
    ['e2e.yml:e2e', undefined],
  ])

  it.each(['ci.yml', 'ci-master.yml', 'e2e.yml'])(
    '%s caches the verified archive only on the lanes that run on ephemeral runners',
    (name) => {
      const script = readFileSync(resolve(root, 'scripts/prepare-ci-bubblewrap.sh'), 'utf8')
      expect(script).toContain('readonly BUBBLEWRAP_CACHE_DIR="${HOME}/.cache/dsh-ci/bubblewrap"')
      const cache = {
        path: '~/.cache/dsh-ci/bubblewrap',
        key: "bubblewrap-${{ runner.os }}-${{ runner.arch }}-${{ hashFiles('scripts/prepare-ci-bubblewrap.sh') }}",
      }
      const workflow = loadWorkflow('.github/workflows/' + name)
      if (!isRecord(workflow.jobs)) throw new TypeError(`${name} must define jobs`)

      let preparations = 0
      for (const [jobName, job] of Object.entries(workflow.jobs)) {
        if (!isRecord(job) || !Array.isArray(job.steps)) continue
        const steps = job.steps.filter(isRecord)
        const preparation = steps.findIndex(step =>
          typeof step.run === 'string' && step.run.includes('bash scripts/prepare-ci-bubblewrap.sh'))
        if (preparation < 0) continue
        preparations += 1
        const key = `${name}:${jobName}`
        if (!cachedJobs.has(key)) {
          expect(
            steps.filter(step => typeof step.uses === 'string' && step.uses.startsWith('actions/cache/')),
            key,
          ).toEqual([])
          continue
        }
        const guard = cachedJobs.get(key)
        const cacheHit = "steps.bubblewrap-cache.outputs.cache-hit != 'true'"
        expect(steps[preparation - 1]).toEqual({
          name: 'Restore verified bubblewrap archive',
          id: 'bubblewrap-cache',
          ...(guard === undefined ? {} : { if: guard }),
          uses: 'actions/cache/restore@v6.1.0',
          with: cache,
        })
        expect(steps[preparation + 1]).toEqual({
          name: 'Save verified bubblewrap archive',
          if: guard === undefined ? cacheHit : `(${guard}) && ${cacheHit}`,
          uses: 'actions/cache/save@v6.1.0',
          with: cache,
        })
      }
      expect(preparations).toBeGreaterThan(0)
    },
  )
})

describe('DeepSeek e2e workflow', () => {
  it('prepares bubblewrap from the pinned payload without a package transaction', () => {
    const workflow = loadWorkflow('.github/workflows/e2e.yml')
    const e2e = workflowJob(workflow, 'e2e')
    if (!Array.isArray(e2e.steps)) throw new TypeError('DeepSeek e2e workflow must define steps')

    const steps = e2e.steps.filter(isRecord)
    expect(steps.find(step => step.name === 'Prepare bubblewrap (unrestrict userns)')).toMatchObject({
      run: 'bash scripts/prepare-ci-bubblewrap.sh',
    })
    expect(JSON.stringify(steps)).not.toContain('apt-get')
  })

  it('bounds profile subprocess fan-out to the tested e2e default', () => {
    const workflow = loadWorkflow('.github/workflows/e2e.yml')
    const e2e = workflowJob(workflow, 'e2e')
    if (!Array.isArray(e2e.steps)) throw new TypeError('DeepSeek e2e workflow must define steps')

    const step = e2e.steps.filter(isRecord).find(candidate => candidate.name === 'E2E tests (real DeepSeek API)')
    expect(step).toMatchObject({ env: { DSH_E2E_MAX_WORKERS: 6 } })
  })
})

describe('Weighted approval workflow', () => {
  it('publishes from the trusted default branch after pull request and review updates', () => {
    const publisher = loadWorkflow('.github/workflows/weighted-approval.yml')
    const reviewEvent = loadWorkflow('.github/workflows/weighted-approval-review-event.yml')
    const pullRequest = workflowEvent(publisher, 'pull_request_target')
    const workflowRun = workflowEvent(publisher, 'workflow_run')
    const review = workflowEvent(reviewEvent, 'pull_request_review')
    const job = workflowJob(publisher, 'publish-status')
    const machineJob = workflowJob(publisher, 'evaluate-machine')
    const recordJob = workflowJob(reviewEvent, 'record-review-event')
    if (!isRecord(publisher.on)) throw new TypeError('weighted-approval workflow must define events')
    if (!isRecord(reviewEvent.on)) throw new TypeError('weighted-approval review event workflow must define events')
    if (!Array.isArray(job.steps)) throw new TypeError('weighted-approval job must define steps')
    if (!Array.isArray(recordJob.steps)) throw new TypeError('weighted-approval review event job must define steps')
    const steps = job.steps.filter(isRecord)
    const checkout = steps.find(step => step.name === 'Check out trusted approval policy')
    const publish = steps.find(step => step.name === 'Publish weighted approval status')
    const recordSteps = recordJob.steps.filter(isRecord)
    const record = recordSteps.find(step => step.name === 'Record review event')

    expect(publisher.name).toBe('weighted-approval')
    expect(Object.keys(publisher.on)).toEqual(['pull_request_target', 'issue_comment', 'workflow_run'])
    expect(workflowEvent(publisher, 'issue_comment').types).toEqual(['created', 'edited', 'deleted'])
    expect(pullRequest.types).toEqual(['opened', 'synchronize', 'reopened', 'ready_for_review', 'converted_to_draft', 'edited'])
    expect(workflowRun).toEqual({ workflows: ['weighted-approval-review-event'], types: ['completed'] })
    expect(reviewEvent.name).toBe('weighted-approval-review-event')
    expect(reviewEvent['run-name']).toBe('weighted-approval-review-event:${{ github.event.pull_request.number }}')
    expect(Object.keys(reviewEvent.on)).toEqual(['pull_request_review'])
    // A review body edit changes no approval state; only a submission or dismissal re-evaluates.
    expect(review.types).toEqual(['submitted', 'dismissed'])
    expect(reviewEvent.permissions).toEqual({})
    expect(publisher.permissions).toEqual({
      checks: 'write',
      contents: 'read',
      'pull-requests': 'write',
      statuses: 'write',
    })
    expect(publisher.concurrency).toEqual({
      group: "weighted-approval-${{ ((github.event_name == 'pull_request_target' && (github.event.pull_request.state != 'open' || "
        + "(github.event.action == 'edited' && github.event.changes.base.ref == null))) || "
        + "(github.event_name == 'workflow_run' && github.event.workflow_run.conclusion != 'success') || "
        + "(github.event_name == 'issue_comment' && (!github.event.issue.pull_request || github.event.issue.state != 'open' || "
        + "(!contains(github.event.comment.body, '/delegate') && !contains(github.event.changes.body.from, '/delegate'))))) && "
        + "format('ignored:{0}', github.run_id) || "
        + "((github.event.pull_request.number || github.event.issue.number) && format('weighted-approval-review-event:{0}', github.event.pull_request.number || github.event.issue.number) || "
        + 'github.event.workflow_run.display_title) }}',
      'cancel-in-progress': false,
    })
    expect(job).toMatchObject({
      if: "(github.event_name != 'pull_request_target' || github.event.pull_request.state == 'open') && "
        + "(github.event_name != 'pull_request_target' || github.event.action != 'edited' || github.event.changes.base.ref != null) && "
        + "(github.event_name != 'workflow_run' || github.event.workflow_run.conclusion == 'success') && "
        + "(github.event_name != 'issue_comment' || (github.event.issue.pull_request && github.event.issue.state == 'open' &&\n"
        + "  (contains(github.event.comment.body, '/delegate') || contains(github.event.changes.body.from, '/delegate'))))",
      name: 'weighted approval publisher',
      outputs: { dismissed: '${{ steps.publish.outputs.dismissed }}' },
      'runs-on': 'ubuntu-latest',
      'timeout-minutes': 5,
    })
    expect(checkout).toMatchObject({
      uses: 'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
      with: {
        ref: '${{ github.event.repository.default_branch }}',
        'persist-credentials': false,
      },
    })
    const token = steps.find(step => step.id === 'decision-token')
    expect(token).toMatchObject({
      'continue-on-error': true,
      uses: 'actions/create-github-app-token@bcd2ba49218906704ab6c1aa796996da409d3eb1',
      with: {
        'client-id': '${{ vars.DSH_APPROVAL_APP_CLIENT_ID }}',
        'private-key': '${{ secrets.DSH_APPROVAL_APP_PRIVATE_KEY }}',
        owner: 'agileclaw',
        repositories: 'agileclaw',
        'permission-checks': 'write',
      },
    })
    const tokenIndex = steps.indexOf(token!)
    expect(tokenIndex).toBeGreaterThan(steps.indexOf(checkout!))
    expect(tokenIndex).toBeLessThan(steps.findIndex(step => step.id === 'revoke'))
    for (const step of steps.filter(step => typeof step.run === 'string' && step.run.startsWith('node .github/review-ownership/check-approval.mjs'))) {
      expect(step.env).toMatchObject({
        DECISION_TOKEN: '${{ steps.decision-token.outputs.token }}',
        DECISION_APP_SLUG: '${{ vars.DSH_APPROVAL_APP_SLUG }}',
      })
    }
    const setupIndex = steps.findIndex(step => typeof step.uses === 'string' && step.uses.startsWith('actions/setup-python@'))
    expect(steps[setupIndex]?.if).toBe("steps.revoke.outputs.active == 'true'")
    expect(steps[setupIndex]?.uses).toBe('actions/setup-python@ece7cb06caefa5fff74198d8649806c4678c61a1')
    const revokeIndex = steps.findIndex(step => step.id === 'revoke')
    expect(revokeIndex).toBeGreaterThan(steps.indexOf(checkout!))
    expect(revokeIndex).toBeLessThan(setupIndex)
    expect(steps[revokeIndex]?.run).toBe('node .github/review-ownership/check-approval.mjs pending')
    expect(steps.at(-1)).toMatchObject({
      if: "failure() && steps.revoke.outputs.active == 'true'",
      run: 'node .github/review-ownership/check-approval.mjs error',
    })
    expect(steps.find(step => step.name === 'Install production lexer')).toMatchObject({
      if: "steps.revoke.outputs.active == 'true'",
      run: 'python3 -m pip install -r .github/review-ownership/requirements.txt',
    })
    expect(publish).toMatchObject({
      id: 'publish',
      if: "steps.revoke.outputs.active == 'true'",
      env: {
        GITHUB_TOKEN: '${{ github.token }}',
        GITHUB_RUN_URL: '${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}',
      },
      run: 'node .github/review-ownership/check-approval.mjs',
    })
    expect(machineJob).toMatchObject({
      needs: 'publish-status',
      // The called workflow owns the review scope and the event filters.
      if: "always() && needs.publish-status.outputs.dismissed == 'true'",
      uses: './.github/workflows/weighted-approval-machine.yml',
    })
    expect(machineJob.permissions).toEqual({ contents: 'read', issues: 'write', 'pull-requests': 'read' })
    expect(machineJob.secrets).toEqual({ DSH_APPROVAL_BOT_TOKEN: '${{ secrets.DSH_APPROVAL_BOT_TOKEN }}' })
    expect(recordJob).toMatchObject({
      if: "github.event.pull_request.state == 'open'",
      name: 'record weighted approval review event',
      'runs-on': 'ubuntu-latest',
      'timeout-minutes': 2,
    })
    expect(record).toBeDefined()
    expect(record?.run).toBe("echo 'Recorded a weighted approval review event.'")
    expect(recordSteps).toHaveLength(1)
    expect(JSON.stringify(publisher)).not.toContain('github.event.pull_request.head')
    expect(JSON.stringify(publisher).match(/secrets\.[A-Za-z0-9_]+/gu)).toEqual(['secrets.DSH_APPROVAL_APP_PRIVATE_KEY', 'secrets.DSH_APPROVAL_BOT_TOKEN'])
    expect(JSON.stringify(reviewEvent)).not.toContain('github.token')
    expect(JSON.stringify(reviewEvent)).not.toContain('secrets.')
  })

  it('re-evaluates head, base, lifecycle, draft, delegated comments, and successful signal runs', () => {
    const publisher = loadWorkflow('.github/workflows/weighted-approval.yml')
    const machine = loadWorkflow('.github/workflows/weighted-approval-machine.yml')
    const publishCondition = workflowJob(publisher, 'publish-status').if
    const machineJob = workflowJob(machine, 'evaluate')
    const machineCondition = machineJob.if
    if (typeof publishCondition !== 'string' || typeof machineCondition !== 'string') {
      throw new TypeError('weighted approval jobs must define trigger conditions')
    }
    const format = (template: string, ...values: unknown[]): string =>
      template.replace(/\{(\d+)\}/gu, (_placeholder: string, index: string) => String(values[Number(index)]))
    const contains = (value: unknown, search: unknown): boolean =>
      typeof value === 'string' && typeof search === 'string' && value.includes(search)
    const context = (github: Record<string, unknown>): Record<string, unknown> => ({
      github,
      contains,
      format,
      inputs: {},
      vars: { DSH_APPROVAL_REVIEW_SCOPE: 'all' },
    })
    // issue_comment and workflow_run payloads have no top-level pull_request. The group expression
    // reads its number with GitHub's null-safe access, so the fixtures supply it for the
    // JavaScript evaluation.
    const pullRequest = { number: 42 }
    const pullRequestEvent = (action: string, changes: Record<string, unknown>): Record<string, unknown> => ({
      event_name: 'pull_request_target',
      run_id: '9001',
      event: { action, changes, pull_request: { ...pullRequest, state: 'open' } },
    })
    const comment = (body: string, previous: string | null = null): Record<string, unknown> => ({
      event_name: 'issue_comment',
      run_id: '9001',
      event: {
        issue: { number: 42, pull_request: {}, state: 'open' },
        comment: { body },
        changes: { body: { from: previous } },
        pull_request: pullRequest,
      },
    })
    const workflowRun = (conclusion: string): Record<string, unknown> => ({
      event_name: 'workflow_run',
      run_id: '9001',
      event: {
        workflow_run: { conclusion, display_title: 'weighted-approval-review-event:42' },
        pull_request: pullRequest,
      },
    })
    const condition = (value: string, github: Record<string, unknown>): unknown =>
      runInNewContext(value, context(github), { timeout: 1000 })
    const group = (value: unknown, github: Record<string, unknown>): string => {
      if (!isRecord(value) || typeof value.group !== 'string') {
        throw new TypeError('weighted approval jobs must define a concurrency group')
      }
      const match = /\$\{\{([\s\S]+?)\}\}/u.exec(value.group)
      if (match === null) throw new TypeError('weighted approval concurrency group must contain an expression')
      const expression = match[1]
      if (expression === undefined) throw new TypeError('weighted approval concurrency group must contain an expression')
      return value.group.replace(match[0], String(runInNewContext(expression, { github, contains, inputs: {}, format }, { timeout: 1000 })))
    }
    const cases: Array<[string, Record<string, unknown>, boolean]> = [
      ['title edit', pullRequestEvent('edited', { base: {}, title: { from: 'Old title' } }), false],
      ['body edit', pullRequestEvent('edited', { base: {}, body: { from: 'Old body' } }), false],
      ['base retarget', pullRequestEvent('edited', { base: { ref: { from: '0' } } }), true],
      ['current /delegate', comment('/delegate @reviewer'), true],
      ['previous /delegate', comment('plain text', '/delegate @reviewer'), true],
      ['status comment', comment('<!-- weighted-approval -->\nApproval score: 1/2'), false],
      ['plain chat', comment('plain text'), false],
      ['failed review signal', workflowRun('failure'), false],
      ['successful review signal', workflowRun('success'), true],
    ]
    for (const action of ['opened', 'synchronize', 'reopened', 'ready_for_review', 'converted_to_draft']) {
      cases.push([action, pullRequestEvent(action, {}), true])
    }
    for (const [label, github, scores] of cases) {
      const suffix = scores ? 'weighted-approval-review-event:42' : 'ignored:9001'
      expect(condition(publishCondition, github), label).toBe(scores)
      expect(condition(machineCondition, github), label).toBe(scores)
      expect(group(publisher.concurrency, github), label).toBe(`weighted-approval-${suffix}`)
      expect(group(machineJob.concurrency, github), label).toBe(`weighted-approval-machine-${suffix}`)
    }
  })
})

describe('Weighted approval machine workflow', () => {
  it('comments and approves from the trusted default branch after pull request and review updates', () => {
    const publisher = loadWorkflow('.github/workflows/weighted-approval-machine.yml')
    const pullRequest = workflowEvent(publisher, 'pull_request_target')
    const workflowRun = workflowEvent(publisher, 'workflow_run')
    const job = workflowJob(publisher, 'evaluate')
    if (!isRecord(publisher.on)) throw new TypeError('weighted-approval workflow must define events')
    if (!Array.isArray(job.steps)) throw new TypeError('weighted-approval job must define steps')
    const steps = job.steps.filter(isRecord)
    const checkout = steps.find(step => step.name === 'Check out trusted approval policy')

    expect(publisher.name).toBe('weighted-approval-machine')
    expect(Object.keys(publisher.on)).toEqual(['pull_request_target', 'issue_comment', 'workflow_run', 'workflow_dispatch', 'workflow_call'])
    expect(workflowEvent(publisher, 'workflow_dispatch').inputs).toEqual({
      pull_number: { description: 'Open pull request to re-evaluate', type: 'string', required: true },
    })
    expect(publisher.on.workflow_call).toEqual({
      secrets: { DSH_APPROVAL_BOT_TOKEN: { description: "Approval credential supplied by the called job's protected environment", required: true } },
    })
    expect(job.environment).toBe('weighted-approval')
    expect(workflowEvent(publisher, 'issue_comment').types).toEqual(['created', 'edited', 'deleted'])
    expect(pullRequest.types).toEqual(['opened', 'synchronize', 'reopened', 'ready_for_review', 'converted_to_draft', 'edited'])
    expect(workflowRun).toEqual({ workflows: ['weighted-approval-review-event'], types: ['completed'] })
    expect(publisher.permissions).toEqual({ contents: 'read', issues: 'write', 'pull-requests': 'read' })
    expect(job.permissions).toBeUndefined()
    expect(publisher.concurrency).toBeUndefined()
    expect(job.concurrency).toEqual({
      group: "weighted-approval-machine-${{ ((github.event_name == 'pull_request_target' && (github.event.pull_request.state != 'open' || "
        + "(github.event.action == 'edited' && github.event.changes.base.ref == null))) || "
        + "(github.event_name == 'workflow_dispatch' && github.ref != format('refs/heads/{0}', github.event.repository.default_branch)) || "
        + "(github.event_name == 'workflow_run' && github.event.workflow_run.conclusion != 'success') || "
        + "(github.event_name == 'issue_comment' && (!github.event.issue.pull_request || github.event.issue.state != 'open' || "
        + "(!contains(github.event.comment.body, '/delegate') && !contains(github.event.changes.body.from, '/delegate'))))) && "
        + "format('ignored:{0}', github.run_id) || "
        + "((inputs.pull_number || github.event.pull_request.number || github.event.issue.number) && format('weighted-approval-review-event:{0}', inputs.pull_number || github.event.pull_request.number || github.event.issue.number) || "
        + 'github.event.workflow_run.display_title) }}',
      'cancel-in-progress': false,
    })
    expect(job).toMatchObject({
      if: "(vars.DSH_APPROVAL_REVIEW_SCOPE == 'all' || (vars.DSH_APPROVAL_REVIEW_SCOPE != '' &&\n"
        + "  (github.event_name == 'workflow_run' && github.event.workflow_run.display_title == format('weighted-approval-review-event:{0}', vars.DSH_APPROVAL_REVIEW_SCOPE) ||\n"
        + "  vars.DSH_APPROVAL_REVIEW_SCOPE == format('{0}', inputs.pull_number || github.event.pull_request.number || github.event.issue.number)))) &&\n"
        + "(github.event_name != 'workflow_dispatch' || github.ref == format('refs/heads/{0}', github.event.repository.default_branch)) && "
        + "(github.event_name != 'pull_request_target' || github.event.pull_request.state == 'open') && "
        + "(github.event_name != 'pull_request_target' || github.event.action != 'edited' || github.event.changes.base.ref != null) && "
        + "(github.event_name != 'workflow_run' || github.event.workflow_run.conclusion == 'success') && "
        + "(github.event_name != 'issue_comment' || (github.event.issue.pull_request && github.event.issue.state == 'open' &&\n"
        + "  (contains(github.event.comment.body, '/delegate') || contains(github.event.changes.body.from, '/delegate'))))",
      name: 'weighted approval review',
      'runs-on': 'ubuntu-latest',
      'timeout-minutes': 5,
    })
    expect(checkout).toMatchObject({
      uses: 'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
      with: {
        ref: '${{ github.event.repository.default_branch }}',
        'persist-credentials': false,
      },
    })
    expect(JSON.stringify(steps)).not.toContain('create-github-app-token')
    const setupIndex = steps.findIndex(step => typeof step.uses === 'string' && step.uses.startsWith('actions/setup-python@'))
    expect(setupIndex).toBeGreaterThan(steps.indexOf(checkout!))
    expect(steps[setupIndex]?.if).toBeUndefined()
    expect(steps[setupIndex]?.uses).toBe('actions/setup-python@ece7cb06caefa5fff74198d8649806c4678c61a1')
    expect(steps.find(step => step.name === 'Install production lexer')).toMatchObject({
      run: 'python3 -m pip install -r .github/review-ownership/requirements.txt',
    })
    expect(steps.at(-1)).toMatchObject({
      name: 'Evaluate weighted approval',
      run: 'node .github/review-ownership/publish-approval.mjs',
    })
    // The final step receives the configured scope verbatim; an unset variable stays unset.
    expect(steps.at(-1)?.env).toEqual({
      APPROVAL_TOKEN: '${{ secrets.DSH_APPROVAL_BOT_TOKEN }}',
      GITHUB_TOKEN: '${{ github.token }}',
      DSH_APPROVAL_REVIEW_SCOPE: '${{ vars.DSH_APPROVAL_REVIEW_SCOPE }}',
    })
    expect(steps.filter(step => typeof step.run === 'string' && step.run.startsWith('node .github/review-ownership/publish-approval.mjs'))).toHaveLength(1)
    expect(JSON.stringify(publisher)).not.toContain('GITHUB_RUN_URL')
    expect(JSON.stringify(steps.slice(0, -1))).not.toContain('DSH_APPROVAL_BOT_TOKEN')
    expect(JSON.stringify(publisher)).not.toContain('statuses')
    expect(JSON.stringify(publisher)).not.toContain('checks')
    expect(JSON.stringify(publisher)).not.toContain('github.event.pull_request.head')
    expect(JSON.stringify(publisher).match(/secrets\.[A-Za-z0-9_]+/gu)).toEqual(['secrets.DSH_APPROVAL_BOT_TOKEN'])
  })
})

describe('Issue lifecycle workflow', () => {
  it('allocates lifecycle runners only for events that can change the board', () => {
    const lifecycle = loadWorkflow('.github/workflows/issue-lifecycle.yml')
    const policy = loadWorkflow('.github/workflows/issue-policy.yml')
    const lifecycleJob = workflowJob(lifecycle, 'lifecycle')
    if (!Array.isArray(lifecycleJob.steps)) throw new TypeError('Issue lifecycle job must define steps')

    expect(lifecycle.on).toHaveProperty('pull_request')
    expect(lifecycle.on).toHaveProperty('pull_request_review')
    expect(lifecycleJob.if).toContain("github.event.review.state == 'changes_requested'")
    expect(lifecycleJob.if).toContain('github.event.changes.body != null')
    // Keep the subscription-type gates: issue-lifecycle does not re-subscribe
    // ready_for_review (issue-policy owns that) and only reacts to submitted
    // review events.
    const lifecyclePullRequest = workflowEvent(lifecycle, 'pull_request')
    const lifecycleReview = workflowEvent(lifecycle, 'pull_request_review')
    expect(lifecyclePullRequest.types).toContain('opened')
    expect(lifecyclePullRequest.types).not.toContain('ready_for_review')
    expect(lifecyclePullRequest.types).toContain('review_requested')
    expect(lifecycleReview.types).toEqual(['submitted'])
    expect(lifecyclePullRequest.types).not.toContain('synchronize')
    expect(lifecyclePullRequest.types).not.toContain('labeled')
    expect(lifecyclePullRequest.types).not.toContain('unlabeled')
    const issueEvents = workflowEvent(lifecycle, 'issues')
    expect(issueEvents.types).not.toContain('assigned')
    expect(issueEvents.types).not.toContain('unassigned')
    expect(issueEvents.types).toContain('typed')
    expect(issueEvents.types).toContain('untyped')
    const steps = lifecycleJob.steps.filter(isRecord)
    const tokenStep = steps.find(s => s.name === 'Create project token')
    const handleStep = steps.find(s => s.name === 'Handle repository event')
    expect(tokenStep?.if).toBeUndefined()
    expect(handleStep?.if).toBeUndefined()

    // issue-policy owns PR validation; it is read-only and a real gate.
    const policyPullRequest = workflowEvent(policy, 'pull_request')
    expect(policyPullRequest.types).toContain('ready_for_review')
  })

  it('mints Project credentials only after preflight and always revalidates current metadata', () => {
    const policy = loadWorkflow('.github/workflows/issue-policy.yml')
    const policyJob = workflowJob(policy, 'policy')
    if (!Array.isArray(policyJob.steps)) throw new TypeError('Issue policy job must define steps')
    const steps = policyJob.steps.filter(isRecord)
    const tokenStep = steps.find(step => step.name === 'Create Project read token')
    const validateStep = steps.find(step => step.name === 'Validate pull request')
    const preflightStep = steps.find(step => step.id === 'preflight')
    expect(preflightStep).toMatchObject({ shell: 'bash' })
    expect(preflightStep?.run).toContain('if [ -f .github/issue-management/selective-preflight.json ]; then')
    expect(preflightStep?.run).toContain('node .github/issue-management/policy.mjs pr-preflight')
    expect(preflightStep?.if).toBeUndefined()
    expect(policyJob.if).toBeUndefined()
    expect(validateStep?.if).toBe("${{ steps.preflight.outputs.legacy-automated != 'true' }}")

    expect(tokenStep).toMatchObject({
      id: 'app-token',
      if: "${{ steps.preflight.outputs.needs-project == 'true' }}",
      uses: 'actions/create-github-app-token@bcd2ba49218906704ab6c1aa796996da409d3eb1',
      with: {
        'client-id': '${{ vars.DSH_ISSUE_APP_CLIENT_ID }}',
        'private-key': '${{ secrets.DSH_ISSUE_APP_PRIVATE_KEY }}',
        owner: 'agileclaw',
        repositories: 'agileclaw',
        'permission-issues': 'read',
        'permission-organization-projects': 'read',
      },
    })
    expect(validateStep).toMatchObject({
      env: {
        GITHUB_TOKEN: '${{ github.token }}',
        PROJECT_TOKEN: '${{ steps.app-token.outputs.token }}',
      },
    })
  })
})

describe('npm release workflows', () => {
  it('passes the optional vendor channel as a quoted argument while preserving default publication', () => {
    const workflow = loadWorkflow('.github/workflows/release-vendor-publish.yml')
    expect(workflow.on).toMatchObject({
      workflow_dispatch: {
        inputs: {
          'dist-tag': {
            required: false,
            type: 'string',
            default: '',
          },
        },
      },
    })
    const publish = workflowJob(workflow, 'publish')
    expect(publish.steps).toContainEqual({
      name: 'Publish tarballs',
      env: {
        NODE_AUTH_TOKEN: '${{ secrets.NPM_TOKEN }}',
        RELEASE_DIST_TAG: '${{ inputs.dist-tag }}',
      },
      run: [
        'args=()',
        'if [[ -n "$RELEASE_DIST_TAG" ]]; then',
        '  args+=(--dist-tag "$RELEASE_DIST_TAG")',
        'fi',
        'pnpm run release:publish --family vendor --from dist/npm-vendor "${args[@]}"',
        '',
      ].join('\n'),
    })
  })

  it('keeps publication dispatch-only and pack in the PR workflow', () => {
    // pack stays in the PR/master release workflows so a PR proves the set packs.
    for (const file of ['release.yml', 'release-vendor.yml']) {
      const workflow = loadWorkflow(`.github/workflows/${file}`)
      if (!isRecord(workflow.jobs)) throw new TypeError(`${file} must define jobs`)
      expect(Object.keys(workflow.jobs).sort()).toEqual(file === 'release.yml' ? ['dependencies', 'pack'] : ['pack'])
    }

    // publication is workflow_dispatch-only (never a PR check) and keeps the
    // npm-publish environment plus the shared dist-tag group.
    for (const file of ['release-publish.yml', 'release-vendor-publish.yml']) {
      const workflow = loadWorkflow(`.github/workflows/${file}`)
      if (!isRecord(workflow.on) || !isRecord(workflow.jobs)) throw new TypeError(`${file} must define on and jobs`)
      expect(Object.keys(workflow.on)).toEqual(['workflow_dispatch'])
      const publish = workflow.jobs.publish
      if (!isRecord(publish)) throw new TypeError(`${file} must define a publish job`)
      expect(publish.environment).toBe('npm-publish')
      expect(publish.concurrency).toMatchObject({ group: 'Release-publish' })
    }
  })

  it('runs dependency policy and npm layout checks in the AgileClaw release workflow', () => {
    const workflow = loadWorkflow('.github/workflows/release.yml')
    const dependencies = workflowJob(workflow, 'dependencies')
    if (!isRecord(workflow.on) || !Array.isArray(dependencies.steps)) {
      throw new TypeError('AgileClaw release workflow must define triggers and dependency steps')
    }
    const commands = dependencies.steps.flatMap(step =>
      isRecord(step) && typeof step.run === 'string' ? [step.run] : [])

    expect(Object.keys(workflow.on).sort()).toEqual(['pull_request', 'push', 'workflow_dispatch'])
    // Both verifications run from one step so the lane pays their longer half.
    const combined = commands.find(command => command.includes('verify-package-dependencies'))
    expect(combined).toContain('verify-npm-install-layout')
    expect(combined).toContain('wait "$dependencies_pid"')
    expect(commands).not.toContain('pnpm run verify-package-dependencies')
    expect(commands).not.toContain('pnpm run verify-npm-install-layout')
    expect(String(dependencies['runs-on'])).toContain('blacksmith-4vcpu-ubuntu-2404')
  })
})

describe('Git hooks', () => {
  it('leaves frozen Agent Note sidecars to the archive verifier', () => {
    const lefthook = loadWorkflow('lefthook.yml')

    for (const hookName of ['pre-commit', 'pre-merge-commit']) {
      const hook = lefthook[hookName]
      if (!isRecord(hook) || !Array.isArray(hook.jobs)) {
        throw new TypeError(`lefthook must define ${hookName} jobs`)
      }
      const pairing: unknown = hook.jobs.find(
        (job: unknown) => isRecord(job) && job.name === 'translation pairing (staged records)',
      )

      expect(pairing).toMatchObject({ exclude: ['.agents/notes/archived/**'] })
    }
  })

  it('repeats the pre-commit whitespace check in CI over the change range, with the history that range needs', () => {
    const preCommit = loadWorkflow('lefthook.yml')['pre-commit']
    if (!isRecord(preCommit) || !Array.isArray(preCommit.jobs)) throw new TypeError('lefthook must define pre-commit jobs')
    expect(preCommit.jobs).toContainEqual({ name: 'whitespace (staged)', run: 'git diff --cached --check' })

    const workflow = loadWorkflow('.github/workflows/ci.yml')
    const { steps } = workflowJob(workflow, 'node-24')
    if (!Array.isArray(steps)) throw new TypeError('node-24 must define steps')
    const names = steps.map((step: unknown) => isRecord(step) ? step.name ?? step.uses : undefined)
    const resolveRange = names.indexOf('Resolve the change range')
    const resolution: unknown = steps[resolveRange]
    expect(resolution).toMatchObject({
      name: 'Resolve the change range',
      id: 'change-range',
      env: {
        BASE_SHA: '${{ env.DSH_CI_BASE_SHA }}',
        HEAD_SHA: '${{ env.DSH_CI_HEAD_SHA }}',
        EVENT_NAME: '${{ github.event_name }}',
      },
    })
    if (!isRecord(resolution) || typeof resolution.run !== 'string') {
      throw new TypeError('Resolve the change range must define run')
    }
    expect(resolution.run).toContain('git cat-file -e "$BASE_SHA^{commit}"')
    expect(resolution.run).toContain('git rev-parse --verify --quiet "$HEAD_SHA^"')
    expect(resolution.run).toContain('git merge-base "$BASE_SHA" "$HEAD_SHA"')
    expect(resolution.run).toContain('git hash-object -t tree /dev/null')
    expect(resolution.run).toContain('::error::')
    const whitespace = names.indexOf('Check whitespace in the change range')
    expect(steps[whitespace]).toEqual({
      name: 'Check whitespace in the change range',
      if: "github.event_name != 'workflow_dispatch'",
      env: { RANGE: '${{ steps.change-range.outputs.whitespace-range }}' },
      run: 'git diff --check "$RANGE"',
    })
    // The archive gate reads the resolved base, so a push cannot compare
    // against an empty pull-request field or an unavailable previous tip.
    expect(steps.find(step => isRecord(step) && step.name === 'Run static gates')).toMatchObject({
      env: { DSH_ARCHIVE_BASE_REF: '${{ steps.change-range.outputs.archive-base }}' },
    })
    // The merge base can be any number of commits behind either tip, and the check needs no installed dependency.
    expect(names[resolveRange - 1]).toMatch(/^actions\/checkout@/)
    expect(steps[resolveRange - 1]).toMatchObject({ with: { 'fetch-depth': 0 } })
    expect(resolveRange).toBeLessThan(whitespace)
    expect(whitespace).toBeLessThan(names.indexOf('Install (immutable)'))
  })

  it('derives a non-empty change range for pull requests, pushes, and dispatches', () => {
    const workflow = loadWorkflow('.github/workflows/ci.yml')
    const env = workflow.env
    if (!isRecord(env)) throw new TypeError('ci.yml must define workflow env')
    const expression = (name: string): string => {
      const raw = env[name]
      if (typeof raw !== 'string' || !raw.startsWith('${{ ') || !raw.endsWith(' }}')) {
        throw new TypeError(`${name} must be an expression`)
      }
      return raw.slice('${{ '.length, -' }}'.length)
    }
    const evaluate = (name: string, github: Record<string, unknown>): unknown =>
      runInNewContext(expression(name), { github }, { timeout: 1000 })
    // GitHub expressions read a property absent from the event payload as
    // null; the nested objects keep the same expression valid under JavaScript.
    const absent = { base: {}, head: {} }
    const cases: Array<[string, Record<string, unknown>, string, string]> = [
      ['pull request', {
        event_name: 'pull_request',
        sha: 'merge-sha',
        event: { pull_request: { base: { sha: 'base-sha' }, head: { sha: 'head-sha' } } },
      }, 'base-sha', 'head-sha'],
      ['push', {
        event_name: 'push',
        sha: 'push-head',
        event: { pull_request: absent, before: 'push-before' },
      }, 'push-before', 'push-head'],
      // A force push or a re-created branch leaves the raw value unusable;
      // the resolution step owns the fallback, so the expression passes it on.
      ['push without a fetched previous tip', {
        event_name: 'push',
        sha: 'push-head',
        event: { pull_request: absent, before: '0'.repeat(40) },
      }, '0'.repeat(40), 'push-head'],
      ['dispatch', {
        event_name: 'workflow_dispatch',
        sha: 'dispatch-sha',
        event: { pull_request: absent },
      }, 'dispatch-sha', 'dispatch-sha'],
    ]
    for (const [label, github, base, head] of cases) {
      expect(evaluate('DSH_CI_BASE_SHA', github), `${label} base`).toBe(base)
      expect(evaluate('DSH_CI_HEAD_SHA', github), `${label} head`).toBe(head)
    }
  })

  it.skipIf(process.platform === 'win32')('resolves a usable range when the pushed-from commit is unavailable', () => {
    const job = workflowJob(loadWorkflow('.github/workflows/ci.yml'), 'node-24')
    if (!Array.isArray(job.steps)) throw new TypeError('node-24 must define steps')
    const step = job.steps.filter(isRecord).find(candidate => candidate.name === 'Resolve the change range')
    if (step === undefined || typeof step.run !== 'string') throw new TypeError('node-24 must resolve the change range')
    const script = step.run
    const temp = mkdtempSync(join(tmpdir(), 'ci-change-range-'))
    try {
      const repo = join(temp, 'repo')
      mkdirSync(repo)
      const git = (args: string[]): ReturnType<typeof spawnSync> =>
        spawnSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8' })
      const ok = (args: string[]): string => {
        const result = git(args)
        expect(result.status, `${args.join(' ')}: ${String(result.stderr)}`).toBe(0)
        return String(result.stdout).trim()
      }
      ok(['init', '-q'])
      ok(['config', 'user.email', 'probe@example.invalid'])
      ok(['config', 'user.name', 'probe'])
      writeFileSync(join(repo, 'f'), 'a\n')
      ok(['add', 'f'])
      ok(['commit', '-qm', 'one'])
      const first = ok(['rev-parse', 'HEAD'])
      writeFileSync(join(repo, 'f'), 'b\n')
      ok(['commit', '-qam', 'two'])
      const head = ok(['rev-parse', 'HEAD'])
      const parent = ok(['rev-parse', 'HEAD^'])
      const emptyTree = ok(['hash-object', '-t', 'tree', '/dev/null'])
      let invocation = 0
      const run = (base: string, eventName: string, headSha = head): {
        status: number | null
        output: string
        outputs: Record<string, string>
      } => {
        const outputFile = join(temp, `outputs-${String(invocation++)}.env`)
        const result = spawnSync('bash', ['-e', '-u', '-o', 'pipefail', '-c', script], {
          cwd: repo,
          encoding: 'utf8',
          env: { ...process.env, BASE_SHA: base, HEAD_SHA: headSha, EVENT_NAME: eventName, GITHUB_OUTPUT: outputFile },
        })
        const outputs: Record<string, string> = {}
        if (existsSync(outputFile)) {
          for (const line of readFileSync(outputFile, 'utf8').trim().split('\n')) {
            const separator = line.indexOf('=')
            if (separator > 0) outputs[line.slice(0, separator)] = line.slice(separator + 1)
          }
        }
        return { status: result.status, output: `${result.stdout}${result.stderr}`, outputs }
      }
      // An ordinary push keeps the fetched previous tip.
      expect(run(parent, 'push')).toMatchObject({
        status: 0,
        outputs: { 'whitespace-range': `${parent}...${head}`, 'archive-base': parent },
      })
      // A zero or missing previous tip falls back to the first parent with a notice.
      for (const base of ['0'.repeat(40), 'deadbeef'.repeat(5)]) {
        const result = run(base, 'push')
        expect(result.status, base).toBe(0)
        expect(result.outputs, base).toEqual({ 'whitespace-range': `${parent}...${head}`, 'archive-base': parent })
        expect(result.output, base).toContain('::notice::')
      }
      // A root commit compares against the empty tree and seals the manifest at the root.
      const rootResult = run('0'.repeat(40), 'push', first)
      expect(rootResult.status).toBe(0)
      expect(rootResult.outputs).toEqual({ 'whitespace-range': `${emptyTree}..${first}`, 'archive-base': first })
      expect(rootResult.output).toContain('::notice::')
      // A non-push event with an unusable base fails with an actionable error.
      const failure = run('0'.repeat(40), 'pull_request')
      expect(failure.status).not.toBe(0)
      expect(failure.output).toContain('::error::')
      expect(failure.output).toContain('workflow_dispatch')
      // A base that exists but shares no history with the head fails loudly
      // rather than letting git print its own "no merge base" fatal.
      const unrelated = ok(['commit-tree', `${head}^{tree}`, '-m', 'unrelated'])
      const disconnected = run(unrelated, 'push')
      expect(disconnected.status).not.toBe(0)
      expect(disconnected.output).toContain('::error::')
      expect(disconnected.output).toContain('merge base')
    } finally {
      rmSync(temp, { recursive: true, force: true })
    }
  })
})

function loadWorkflow(path: string): Record<string, unknown> {
  const workflow: unknown = yaml.load(readFileSync(resolve(root, path), 'utf8'))
  if (!isRecord(workflow)) throw new TypeError(`${path} must define a workflow`)
  return workflow
}

function workflowEvent(workflow: Record<string, unknown>, event: string): Record<string, unknown> {
  if (!isRecord(workflow.on) || !isRecord(workflow.on[event])) {
    throw new TypeError(`workflow must define the ${event} event`)
  }
  return workflow.on[event]
}

function workflowJob(workflow: Record<string, unknown>, job: string): Record<string, unknown> {
  if (!isRecord(workflow.jobs) || !isRecord(workflow.jobs[job])) {
    throw new TypeError(`workflow must define the ${job} job`)
  }
  return workflow.jobs[job]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

describe('Policy workflow shells', () => {
  it.each(['pr-check-on-head-branch.yml', 'pr-check-after-approve.yml', 'pr-check-on-base-branch.yml'])(
    '%s runs shell blocks that parse',
    (file) => {
      if (process.platform === 'win32') return
      const workflow = loadWorkflow('.github/workflows/' + file)
      if (!isRecord(workflow.jobs)) throw new TypeError(`${file} must define jobs`)
      for (const job of Object.values(workflow.jobs)) {
        if (!isRecord(job) || !Array.isArray(job.steps)) continue
        for (const step of job.steps) {
          if (!isRecord(step) || typeof step.run !== 'string') continue
          const parsed = spawnSync('bash', ['-n'], { input: step.run, encoding: 'utf8' })
          expect(`${String(step.name ?? step.id)}: ${parsed.status}: ${parsed.stderr}`).toBe(`${String(step.name ?? step.id)}: 0: `)
        }
      }
    },
  )
})

describe('Review-ownership workflow', () => {
  it('runs the approval scoring unit tests on every pull request', () => {
    const workflow = loadWorkflow('.github/workflows/review-ownership.yml')
    expect(workflow.on).toEqual({ pull_request: null })
    expect(workflow.permissions).toEqual({ contents: 'read' })
    const steps = workflowJob(workflow, 'review-ownership').steps
    if (!Array.isArray(steps)) throw new TypeError('review-ownership must define steps')
    const commands = steps.filter(isRecord).map(step => typeof step.run === 'string' ? step.run : '')
    expect(commands).toContain(
      "uv run --python 3.10 --with-requirements .github/review-ownership/requirements.txt python -m unittest discover -s .github/review-ownership -p 'test_*.py'",
    )
  })
})

describe('Policy workflows', () => {
  const workflows = [
    ['pr-check-on-head-branch.yml', ['master']],
    ['pr-check-after-approve.yml', ['approve']],
  ] as const

  function stepsOf(job: Record<string, unknown>): Record<string, unknown>[] {
    const steps = job.steps as unknown[]
    if (!Array.isArray(steps)) throw new TypeError('job must define steps')
    return steps.filter(isRecord)
  }

  it.each(workflows)('%s runs each check from master and reads its mode from a repository variable', (file, jobs) => {
    const workflow = loadWorkflow('.github/workflows/' + file)
    expect(Object.keys(workflow).filter(key => key !== 'name')).toEqual(['on', 'permissions', 'concurrency', 'jobs'])
    const events = workflow.on
    if (!isRecord(events)) throw new TypeError(`${file} must declare events`)
    expect(events).not.toHaveProperty('pull_request')
    expect(events).toHaveProperty('pull_request_target')
    for (const job of jobs) {
      const check = stepsOf(workflowJob(workflow, job)).find(step => typeof step.uses === 'string' && step.uses.startsWith('dengruihan/AgileClaw-check@'))
      if (check === undefined || !isRecord(check.env)) throw new TypeError(`${file} ${job} must run the check action with env`)
      expect(String(check.env.CHECK_MODE)).toContain('vars.MERGE_POLICY_')
    }
  })

  it('runs on the release branches as well as master, on both pull requests and base-branch pushes', () => {
    const branches = ['master', 'release/dsh-[0-9]+.[0-9]+.[0-9]+']
    for (const file of ['pr-check-on-head-branch.yml', 'pr-check-after-approve.yml']) {
      const workflow = loadWorkflow('.github/workflows/' + file)
      const events = workflow.on
      if (!isRecord(events) || !isRecord(events.pull_request_target)) throw new TypeError(`${file} must trigger on pull_request_target`)
      expect(events.pull_request_target.branches).toEqual(branches)
    }
    const workflow = loadWorkflow('.github/workflows/pr-check-on-base-branch.yml')
    const events = workflow.on
    if (!isRecord(events) || !isRecord(events.push)) throw new TypeError('the base-branch workflow must trigger on push')
    expect(events.push.branches).toEqual(branches)
  })

  it('decides the review verdict in one Approve Check job that can publish the check run', () => {
    const workflow = loadWorkflow('.github/workflows/pr-check-after-approve.yml')
    if (!isRecord(workflow.jobs)) throw new TypeError('the workflow must define jobs')
    expect(Object.keys(workflow.jobs)).toEqual(['approve'])
    const job = workflow.jobs.approve
    if (!isRecord(job) || !isRecord(job.permissions)) throw new TypeError('the approve job must declare permissions')
    expect(job.name).toBe('Approve Check')
    expect(job.permissions.checks).toBe('write')
    const check = stepsOf(job).find(step => typeof step.uses === 'string' && step.uses.startsWith('dengruihan/AgileClaw-check@'))
    if (check === undefined || !isRecord(check.env)) throw new TypeError('the job must run the check action with env')
    expect(String(check.env.CHECK_MODE)).toContain('vars.MERGE_POLICY_HEAD_DIFF')
    expect(JSON.stringify(workflow)).not.toContain('MERGE_POLICY_REVIEW')
  })

  it('keeps the pre-merge build behind the merge step, which honours the mode on its failures', () => {
    const steps = stepsOf(workflowJob(loadWorkflow('.github/workflows/pr-check-on-head-branch.yml'), 'pre-merge'))
    const merge = steps.findIndex(step => step.id === 'merge')
    const build = steps.findIndex(step => step.name === "Run the tree's pre-merge check")
    expect(merge).toBeGreaterThanOrEqual(0)
    expect(build).toBeGreaterThan(merge)
    const merging = steps[merge]
    if (merging === undefined || !isRecord(merging.env)) throw new TypeError('the merge step must set env')
    expect(String(merging.env.CHECK_MODE)).toContain('MERGE_POLICY_PRE_MERGE')
    for (const step of steps.slice(merge)) {
      if (typeof step.run !== 'string') continue
      expect(step.run).toContain('"$CHECK_MODE" = block')
    }
    for (const step of steps.slice(merge + 1)) expect(step.if).toBe("steps.merge.outputs.merged == 'true'")
    const run = steps[build]?.run
    if (typeof run !== 'string') throw new TypeError('the pre-merge check step must run a command')
    expect(run).toContain('node scripts/pre-merge-check.ts')
    // The script annotates its own failures; the step keeps a mode-aware guard for a check that crashes.
    expect(run).toContain('exited without reporting')
    expect(run).toContain('"$CHECK_MODE" = block')
  })
})
