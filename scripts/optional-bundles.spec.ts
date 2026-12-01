/** The delivered Web composition's Schedule rows, the optional bundles it ships switched off, and their display metadata. */

import { globSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import type { EntryOptions } from '@agileclaw/cordis-plugin-loader'
import { loadOverlayPatches } from '../packages/boot/app-boot/src/index.ts'
import { readPluginMeta } from '../packages/boot/app-boot/src/package-meta.ts'
import { bundlePatchPaths, composeEntries } from '../packages/boot/app-boot/src/profile.ts'
import { OPTIONAL_BUNDLES, PROFILE_TEMPLATES } from '../packages/util/official-bundles/src/bundles.ts'
import type { DshBundleManifest } from '../packages/util/package-manifest/src/types.ts'

const root = resolve(import.meta.dirname, '..')

interface Manifest {
  name: string
  agileclaw?: { bundle?: DshBundleManifest }
  dsh?: { bundle?: DshBundleManifest }
}

const bundles = new Map(globSync('packages/*/*/package.json', { cwd: root }).map((path) => {
  const manifest = JSON.parse(readFileSync(resolve(root, path), 'utf8')) as Manifest
  return [manifest.name, { dir: dirname(resolve(root, path)), manifest }]
}))

function bundle(name: string): { dir: string; patches: ReturnType<typeof loadOverlayPatches> } {
  const entry = bundles.get(name)
  const declared = entry?.manifest.agileclaw?.bundle ?? entry?.manifest.dsh?.bundle
  if (entry === undefined || declared === undefined) throw new Error(`${name} is not a workspace bundle`)
  return { dir: entry.dir, patches: bundlePatchPaths(entry.dir, declared).flatMap(path => loadOverlayPatches('test', path)) }
}

const lightweight = [
  '@agileclaw/dsh-experimental-session-search',
]

function presetRows(entries: EntryOptions[], id: string): EntryOptions[] {
  const preset = entries.find(entry => entry.id === id)
  if (preset === undefined) throw new Error(`missing preset ${id}`)
  return (preset.config as { plugins: EntryOptions[] }).plugins
}

function flattenRows(entries: EntryOptions[]): EntryOptions[] {
  return entries.flatMap(entry => [entry, ...entry.group && Array.isArray(entry.config) ? flattenRows(entry.config as EntryOptions[]) : []])
}


describe('optional bundles', () => {
  const shipped = ['@agileclaw/dsh-base', '@agileclaw/dsh-web-app'].map(name => bundle(name).patches)

  it('ships at least one bundle switched off', () => {
    expect(OPTIONAL_BUNDLES.length).toBeGreaterThan(0)
  })

  const layered = OPTIONAL_BUNDLES

  it.each(layered)('%s composes over the Web profile without a skipped patch', (name) => {
    const { patches } = bundle(name)
    const warnings: string[] = []
    const composed = composeEntries([...shipped, patches], message => warnings.push(message))
    expect(warnings).toEqual([])
    // Inserted ids remain addressable in the composed profile tree.
    const ids = new Set(flattenRows(composed).map(entry => entry.id))
    for (const patch of patches) {
      for (const row of patch.insert ?? []) {
        expect(typeof row.id).toBe('string')
        expect(ids.has(row.id)).toBe(true)
      }
    }
    // One top-level row per id: a duplicate declaration leaves the Loader with the last one, silently
    // replacing the layer that declared the id first.
    const topLevelIds = composed.flatMap(entry => typeof entry.id === 'string' ? [entry.id] : [])
    expect(topLevelIds).toHaveLength(new Set(topLevelIds).size)
    // An id-targeted patch reaches a row another layer inserted: the id resolves to exactly one top-level
    // row, and the override keeps the package the shipped layer declared on it.
    const shippedComposed = composeEntries([...shipped])
    for (const patch of patches) {
      if (patch.insert !== undefined || typeof patch.id !== 'string') continue
      const matches = composed.filter(entry => entry.id === patch.id)
      expect(matches).toHaveLength(1)
      expect(matches[0]?.name).toBe(shippedComposed.find(entry => entry.id === patch.id)?.name)
    }
  })

  it('ships every lightweight bundle without selecting it in a default template', () => {
    const defaults = Object.values(PROFILE_TEMPLATES).flatMap(template => template.bundles)
    for (const name of lightweight) {
      expect(OPTIONAL_BUNDLES).toContain(name)
      expect(defaults).not.toContain(name)
    }
  })

  it('composes every lightweight selection as Host rows without changing any preset', () => {
    const baseline = composeEntries(shipped)
    const layers = lightweight.map(name => bundle(name).patches)
    for (let mask = 0; mask < 2 ** lightweight.length; mask += 1) {
      const selected = layers.filter((_layer, index) => (mask & 2 ** index) !== 0)
      const warnings: string[] = []
      const composed = composeEntries([...shipped, ...selected], warning => warnings.push(warning))
      expect(warnings).toEqual([])
      for (const id of ['preset-standard', 'preset-cordis', 'preset-ptc', 'preset-minimal']) {
        expect(presetRows(composed, id)).toEqual(presetRows(baseline, id))
      }
      const ids = flattenRows(composed).map(row => row.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('contributes global tools from Host rows with independently isolated services', () => {
    const composed = composeEntries([...shipped, ...lightweight.map(name => bundle(name).patches)])
    const names = flattenRows(composed).map(row => row.name)
    expect(names).toContain('@agileclaw/dsh-tool-session-query')
    const search = composed.find(row => row.id === 'optional-session-search')
    expect(search?.isolate).toEqual({ sessionQuery: true })
    expect(search?.config).toEqual([
      { id: 'optional-session-query-sqlite', name: '@agileclaw/dsh-session-query-sqlite', config: { path: ':memory:', openAt: 'first-search' } },
      { id: 'optional-tool-session-query', name: '@agileclaw/dsh-tool-session-query' },
    ])
    expect(composed.find(row => row.id === 'session-query-sqlite')?.config).toEqual({ path: ':memory:', openAt: 'never' })
    expect(composed.find(row => row.id === 'session-title-llm')?.disabled).not.toBe(true)
  })

  it('delivers the Schedule service and task page without a Host clock row', () => {
    const composed = composeEntries(shipped)
    // The delivered composition carries the Host Schedule service and its task
    // page enabled; the clock stays preset-level, so no Host row declares it.
    for (const row of [
      { id: 'schedule', name: '@agileclaw/dsh-schedule' },
      { id: 'ui-schedule', name: '@agileclaw/dsh-client-ui-schedule' },
    ]) {
      expect(composed.filter(entry => entry.id === row.id && entry.name === row.name && entry.disabled !== true))
        .toHaveLength(1)
    }
    expect(composed.some(entry => entry.id === 'time-context')).toBe(false)
  })

  it('keeps the clock and the reminder tools on the presets that declare them', () => {
    const composed = composeEntries(shipped)
    type PresetRow = { id?: string; name?: string; disabled?: boolean; config?: unknown }
    const presetPlugins = (id: string): PresetRow[] => {
      const row = composed.find(entry => entry.id === id)
      if (row === undefined) throw new Error(`missing delivered preset row ${id}`)
      const flat: PresetRow[] = []
      // A `cordis:group` row nests its children in its own `config` array.
      const walk = (rows: PresetRow[]): void => {
        for (const entry of rows) {
          flat.push(entry)
          if (Array.isArray(entry.config)) walk(entry.config as PresetRow[])
        }
      }
      walk((row.config as { plugins: PresetRow[] }).plugins)
      return flat
    }
    for (const id of ['preset-standard', 'preset-cordis', 'preset-ptc']) {
      const plugins = presetPlugins(id)
      for (const plugin of [
        { id: 'time-context', name: '@agileclaw/dsh-time-context' },
        { id: 'tool-schedule', name: '@agileclaw/dsh-tool-schedule' },
      ]) {
        const matches = plugins.filter(row => row.id === plugin.id && row.name === plugin.name)
        expect(matches).toHaveLength(1)
        expect(matches[0]?.disabled).not.toBe(true)
      }
    }
    for (const id of ['preset-standard', 'preset-cordis', 'preset-ptc']) {
      for (const rowId of ['tool-subagent', 'tool-subagent-fork']) {
        expect(presetPlugins(id).find(plugin => plugin.id === rowId)?.config).not.toHaveProperty('toolFilter')
      }
    }
    // `minimal` declares neither, so it composes no clock reading and no reminder tool.
    expect(presetPlugins('preset-minimal').some(row => row.name === '@agileclaw/dsh-time-context'
      || row.name === '@agileclaw/dsh-tool-schedule')).toBe(false)
  })

  it.each(OPTIONAL_BUNDLES)('%s resolves a title, description, and icon in both shipped languages', (name) => {
    const meta = readPluginMeta(name, pathToFileURL(`${bundle(name).dir}/package.json`).href)
    expect(meta?.error).toBeUndefined()
    for (const field of [meta?.title, meta?.description]) {
      expect(typeof field).toBe('object')
      for (const language of ['en', 'zh']) expect((field as Record<string, string>)[language]).toMatch(/\S/)
    }
    expect(meta?.icon).toMatch(/^data:image\//)
  })
})
