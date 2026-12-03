import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  collectPackageAliases,
  collectPackageNames,
  handWrittenAliases,
  mappedSpecifiers,
  missingAliasTargets,
  renderAliases,
  uncoveredPackages,
  writeRegion,
} from './gen-tsconfig-paths.ts'

const root = resolve(import.meta.dirname, '..')

describe('generated tsconfig package aliases', () => {
  it('maps each package to its own source directory', () => {
    const aliases = collectPackageAliases()
    expect(aliases.length).toBeGreaterThan(100)
    const session = aliases.find(alias => alias.specifier === '@agileclaw/dsh-session')
    expect(session).toEqual({
      specifier: '@agileclaw/dsh-session',
      source: './packages/core/session/src',
    })
    // Sorted, so a package added anywhere lands in a stable spot in the diff.
    expect([...aliases].sort((a, b) => a.specifier.localeCompare(b.specifier))).toEqual(aliases)
    // Only packages named after their directory: the rest carry hand-written
    // aliases, because the removed wildcards could never have resolved them.
    expect(aliases.some(alias => alias.specifier === '@agileclaw/dsh-typert-protocol')).toBe(false)
  })

  it('yields to a hand-written alias and closes without a trailing comma', () => {
    const aliases = [
      { specifier: '@agileclaw/dsh-a', source: './packages/g/a/src' },
      { specifier: '@agileclaw/dsh-b', source: './packages/g/b/src' },
      { specifier: '@agileclaw/dsh-c', source: './packages/g/c/src' },
    ]
    const body = renderAliases(aliases, new Set(['@agileclaw/dsh-a']))

    expect(body).toBe([
      '      "@agileclaw/dsh-b": ["./packages/g/b/src"]',
      '      "@agileclaw/dsh-c": ["./packages/g/c/src"]',
    ].join(',\n'))
    expect(body.endsWith(',')).toBe(false)
  })

  it('replaces only the marked region', () => {
    const text = [
      '{ "before": 1,',
      '      // BEGIN generated package aliases — pnpm run gen-tsconfig-paths',
      '      "stale": ["gone"]',
      '      // END generated package aliases',
      '  "after": 2 }',
    ].join('\n')

    const next = writeRegion(text, '      "fresh": ["kept"]')

    expect(next).toContain('{ "before": 1,')
    expect(next).toContain('  "after": 2 }')
    expect(next).toContain('"fresh": ["kept"]')
    expect(next).not.toContain('stale')
  })

  it('refuses a config without the region markers', () => {
    expect(() => writeRegion('{}', '')).toThrow('missing the generated-region markers')
  })

  it('names a package that no alias covers', () => {
    // Deleting the group wildcards removed the fallback that used to resolve a
    // package nobody had aliased. A package whose name does not match its
    // directory is skipped by the generator, so without this check it would
    // resolve through the workspace symlink to built lib/types instead.
    expect(uncoveredPackages(
      ['@agileclaw/dsh-a', '@agileclaw/dsh-b'],
      new Set(['@agileclaw/dsh-a']),
    )).toEqual(['@agileclaw/dsh-b'])

    expect(uncoveredPackages(['@agileclaw/dsh-a'], new Set(['@agileclaw/dsh-a']))).toEqual([])
  })

  it('reports a hand-written alias whose target does not exist', () => {
    const config = [
      '{ "compilerOptions": { "paths": {',
      '  "@agileclaw/dsh-session": ["./packages/core/session/src"],',
      '  "@agileclaw/dsh-removed": ["./packages/experimental/removed-package/src"]',
      '} } }',
    ].join('\n')

    const aliases = handWrittenAliases(config)
    expect(aliases).toEqual([
      { specifier: '@agileclaw/dsh-session', targets: ['./packages/core/session/src'] },
      { specifier: '@agileclaw/dsh-removed', targets: ['./packages/experimental/removed-package/src'] },
    ])
    expect(missingAliasTargets(aliases, root)).toEqual([
      { specifier: '@agileclaw/dsh-removed', target: './packages/experimental/removed-package/src' },
    ])
  })

  it('accepts an existing target and an existing wildcard prefix', () => {
    // A wildcard expands per importing specifier, but the directory before
    // its first `*` must exist for any expansion to be possible.
    const config = [
      '{ "compilerOptions": { "paths": {',
      '  "@agileclaw/dsh-session": ["./packages/core/session/src"],',
      '  "@agileclaw/cordis-plugin-http/src/*": ["./vendor/http/src/*"],',
      '  "@agileclaw/dsh-client-*/client": ["./packages/client/*/src/client"]',
      '} } }',
    ].join('\n')

    expect(missingAliasTargets(handWrittenAliases(config), root)).toEqual([])
  })

  it('reports a wildcard whose directory prefix does not exist', () => {
    const config = [
      '{ "compilerOptions": { "paths": {',
      '  "@deepseek-ai/dsh-gone/*": ["./packages/experimental/gone/src/*"]',
      '} } }',
    ].join('\n')

    expect(missingAliasTargets(handWrittenAliases(config), root)).toEqual([
      { specifier: '@deepseek-ai/dsh-gone/*', target: './packages/experimental/gone/src/*' },
    ])
  })

  it('counts a key declared both outside and inside the generated region as hand-written', () => {
    const config = [
      '{ "compilerOptions": { "paths": {',
      '  "@agileclaw/dsh-agent": ["./packages/nowhere/agent/src"],',
      '      // BEGIN generated package aliases — pnpm run gen-tsconfig-paths',
      '      "@agileclaw/dsh-agent": ["./packages/core/agent/src"]',
      '      // END generated package aliases',
      '} } }',
    ].join('\n')

    const handWritten = handWrittenAliases(config)
    expect(handWritten).toEqual([
      { specifier: '@agileclaw/dsh-agent', targets: ['./packages/nowhere/agent/src'] },
    ])
    expect(missingAliasTargets(handWritten, root)).toEqual([
      { specifier: '@agileclaw/dsh-agent', target: './packages/nowhere/agent/src' },
    ])
    // The hand-written declaration wins, so re-rendering drops the generated
    // duplicate; --check reports that difference as stale.
    const next = writeRegion(config, renderAliases(
      [{ specifier: '@agileclaw/dsh-agent', source: './packages/core/agent/src' }],
      new Set(handWritten.map(alias => alias.specifier)),
    ))
    expect(next).not.toBe(config)
  })

  it('rejects a paths value that is not an array of target paths', () => {
    expect(() => handWrittenAliases(
      '{ "compilerOptions": { "paths": { "@agileclaw/dsh-x": "./nowhere" } } }',
    )).toThrow('not an array of target paths')
  })

  it('leaves generated aliases to the coverage check', () => {
    // The generator re-renders this region from packages on disk: a vanished
    // package makes the region stale or uncovers the name. Treating region
    // entries as hand-written would report targets the generator owns.
    const config = [
      '{ "compilerOptions": { "paths": {',
      '      // BEGIN generated package aliases — pnpm run gen-tsconfig-paths',
      '      "@agileclaw/dsh-generated": ["./packages/generated/gone/src"]',
      '      // END generated package aliases',
      '} } }',
    ].join('\n')

    expect(handWrittenAliases(config)).toEqual([])
    expect(missingAliasTargets(handWrittenAliases(config), root)).toEqual([])
  })

  it('covers every workspace package in the committed config', () => {
    const config = readFileSync(resolve(root, 'tsconfig.base.json'), 'utf8')
    // Includes the packages the generator skips because their name does not
    // match their directory: those carry hand-written aliases.
    const names = collectPackageNames()
    expect(names).toContain('@agileclaw/dsh-typert-protocol')
    expect(uncoveredPackages(names, mappedSpecifiers(config))).toEqual([])
    // Every hand-written target names a file or directory that exists, so a
    // removed package leaves no inert alias behind.
    expect(missingAliasTargets(handWrittenAliases(config), root)).toEqual([])
  })

  it('leaves no wildcard that probes every package group', () => {
    const config = readFileSync(resolve(root, 'tsconfig.base.json'), 'utf8')
    // A wildcard lists one candidate per group, so resolving a package late in
    // the list costs a filesystem probe — and under tsx a decorated module
    // error — for every group before it.
    expect(config).not.toContain('"@agileclaw/dsh-*":')
  })
})
