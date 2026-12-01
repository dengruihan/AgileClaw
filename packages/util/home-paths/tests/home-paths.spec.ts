import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  AGILECLAW_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_DSH_HOME_DISPLAY,
  DSH_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultDshHome,
  dshCachePath,
  dshHomeDisplay,
  dshHomePath,
  dshPath,
  expandHomePath,
  legacyDshHomeHint,
  resolveAgentsHome,
  resolveDshHome,
} from '@deepseek-ai/dsh-home-paths'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('dsh path helpers', () => {
  it('owns the shared default AgileClaw home directory name', () => {
    expect(AGILECLAW_HOME_DIR_NAME).toBe('.agileclaw')
    expect(DSH_HOME_DIR_NAME).toBe('.agileclaw')
    expect(DEFAULT_DSH_HOME_DISPLAY).toBe('~/.agileclaw')
    expect(defaultDshHome()).toBe(join(homedir(), '.agileclaw'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.agileclaw')).toBe(join(homedir(), '.agileclaw'))
    expect(expandHomePath('~\\.agileclaw')).toBe(join(homedir(), '.agileclaw'))
    expect(expandHomePath('/tmp/.agileclaw')).toBe('/tmp/.agileclaw')
    expect(expandHomePath('~other/.agileclaw')).toBe('~other/.agileclaw')
  })

  it('resolves explicit path before AGILECLAW_HOME, the DSH_HOME alias, and the default', () => {
    const envHome = join(homedir(), 'env-dsh')

    expect(resolveDshHome('/tmp/explicit-dsh', { AGILECLAW_HOME: '~/env-dsh' })).toBe(resolve('/tmp/explicit-dsh'))
    expect(resolveDshHome(undefined, { AGILECLAW_HOME: '~/env-dsh' })).toBe(envHome)
    expect(resolveDshHome(undefined, { DSH_HOME: '~/legacy-dsh' })).toBe(join(homedir(), 'legacy-dsh'))
    expect(resolveDshHome(undefined, { AGILECLAW_HOME: '~/env-dsh', DSH_HOME: '~/legacy-dsh' })).toBe(envHome)
    expect(resolveDshHome(undefined, { AGILECLAW_HOME: '  ', DSH_HOME: '~/legacy-dsh' })).toBe(join(homedir(), 'legacy-dsh'))
    expect(resolveDshHome(undefined, {})).toBe(defaultDshHome())
  })

  it('treats an empty or whitespace-only home variable as unset', () => {
    expect(resolveDshHome(undefined, { AGILECLAW_HOME: '' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { AGILECLAW_HOME: '   ' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { DSH_HOME: '' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { DSH_HOME: '   ' })).toBe(defaultDshHome())
  })

  it('joins child segments onto the resolved DSH_HOME', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshHomePath()).toBe(join(homedir(), 'env-dsh'))
    expect(dshHomePath('storages', 'cache')).toBe(join(homedir(), 'env-dsh', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', () => {
    expect(dshHomeDisplay(resolve(defaultDshHome()))).toBe('~/.agileclaw')
    expect(dshHomeDisplay('/some/other/root')).toBe('$AGILECLAW_HOME')
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before DSH_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { DSH_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('treats an empty or whitespace-only DSH_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { DSH_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()))).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root')).toBe('$DSH_AGENTS_HOME')
  })

  it.each([
    [undefined, join(homedir(), '.agileclaw')],
    ['', join(homedir(), '.agileclaw')],
    ['   ', join(homedir(), '.agileclaw')],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves cache paths with DSH_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('DSH_HOME', home)
    try {
      expect(dshCachePath()).toBe(join(expectedHome, 'cache'))
      expect(dshCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    try {
      expect(dshCachePath({ dshHome: '~/explicit-dsh' })).toBe(join(homedir(), 'explicit-dsh', 'cache'))
      expect(dshCachePath({ dshHome: './explicit-dsh' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-dsh/cache/attachments/request-images'))
      expect(dshCachePath({}, 'attachments')).toBe(join(homedir(), 'env-dsh', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    [undefined, join(homedir(), '.agileclaw')],
    ['', join(homedir(), '.agileclaw')],
    ['~/env-dsh', join(homedir(), 'env-dsh')],
    ['./relative-dsh', resolve('./relative-dsh')],
  ] as const)('resolves category paths with DSH_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('DSH_HOME', home)
    for (const category of ['config', 'data', 'state', 'cache', 'backup'] as const) {
      expect(dshPath(category)).toBe(join(expectedHome, category))
      expect(dshPath(category, 'owner', 'file.json')).toBe(join(expectedHome, category, 'owner', 'file.json'))
    }
  })

  it('resolves a configured category home before the environment', () => {
    vi.stubEnv('DSH_HOME', '~/env-dsh')
    expect(dshPath({ category: 'state', dshHome: '~/explicit-dsh' }, 'logs')).toBe(join(homedir(), 'explicit-dsh', 'state', 'logs'))
    expect(dshPath({ category: 'data', dshHome: undefined })).toBe(join(homedir(), 'env-dsh', 'data'))
  })

  it('suggests the pre-rename home only while it is the only one that exists', async () => {
    const home = await mkdtemp(join(tmpdir(), 'dsh-legacy-home-'))
    try {
      expect(legacyDshHomeHint({}, home)).toBeUndefined()
      await mkdir(join(home, '.dsh'))
      expect(legacyDshHomeHint({}, home)).toBe(
        'agc: using ~/.agileclaw; your previous data remains in ~/.dsh (set AGILECLAW_HOME=~/.dsh to keep using it)',
      )
      expect(legacyDshHomeHint({ AGILECLAW_HOME: '~/elsewhere' }, home)).toBeUndefined()
      expect(legacyDshHomeHint({ DSH_HOME: '~/elsewhere' }, home)).toBeUndefined()
      expect(legacyDshHomeHint({ AGILECLAW_HOME: '   ' }, home)).toBe(
        'agc: using ~/.agileclaw; your previous data remains in ~/.dsh (set AGILECLAW_HOME=~/.dsh to keep using it)',
      )
      await mkdir(join(home, '.agileclaw'))
      expect(legacyDshHomeHint({}, home)).toBeUndefined()
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dsh-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
