/**
 * The bundle's substance is its patch file: the `dsh.bundle.patch` manifest
 * field must name a real, parseable patch list.
 */

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@agileclaw/cordis-plugin-include'

describe('dsh-base bundle', () => {
  it('declares a parseable patch list through the agileclaw.bundle.patch manifest field', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(
      readFileSync(resolve(root, 'package.json'), 'utf8'),
    ) as {
      dependencies?: Record<string, string>
      agileclaw?: { bundle?: { patch?: string } }
      dsh?: { bundle?: { patch?: string } }
    }
    // The manifest this repository ships declares the bundle under the current brand key.
    expect(manifest.agileclaw?.bundle?.patch).toBe('./cordis.patch.yml')
    const parsed = parseEntryYaml(readFileSync(resolve(root, manifest.agileclaw!.bundle!.patch!), 'utf8'))
    expect(Array.isArray(parsed)).toBe(true)
    // The base layer is one insert list over the empty profile root.
    const rows = (parsed as { insert?: { id?: string; config?: Record<string, unknown>; disabled?: boolean }[] }[]).flatMap(
      patch => patch.insert ?? [],
    )
    expect(rows.length).toBeGreaterThan(50)
    expect(rows.some(row => row.id === 'agent-loop')).toBe(true)
    expect(rows.find(row => row.id === 'session-telemetry-otel')?.disabled).toBeUndefined()
    expect(rows.find(row => row.id === 'session-telemetry-otel')?.config?.['mode']).toEqual({
      __jsExpr: "process.env.DSH_TELEMETRY_MODE || 'DISABLED'",
    })
    expect(rows.find(row => row.id === 'hmr')).toMatchObject({
      config: { root: [] },
    })
    expect(rows.filter(row => row.id === 'subagent-codex')).toHaveLength(0)
    expect(rows.filter(row => row.id === 'subagent-claude-code')).toHaveLength(0)
    expect(rows.find(row => row.id === 'web')?.config).toEqual({ fetchProvider: 'http' })
    expect(rows.find(row => row.id === 'web-deepseek-api')).toEqual({ id: 'web-deepseek-api', name: '@agileclaw/dsh-web-deepseek-api' })
    expect(rows.find(row => row.id === 'web-fetch-http')).toBeDefined()
    expect(rows.find(row => row.id === 'web-search-deepseek')).toMatchObject({
      name: '@agileclaw/dsh-web-search-deepseek', config: { apiKeyEnv: 'DEEPSEEK_API_KEY' },
    })
    expect(rows.find(row => row.id === 'tool-web')?.config).toMatchObject({ fetch: true })
    expect(manifest.dependencies).toHaveProperty('@agileclaw/dsh-web-fetch-http')
    expect(manifest.dependencies).toHaveProperty('@agileclaw/dsh-web-deepseek-api')
    expect(manifest.dependencies).toHaveProperty('@agileclaw/dsh-web-search-deepseek')
  })

  it('mounts one POSIX shell stack and no removed PowerShell twin', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const parsed = parseEntryYaml(readFileSync(resolve(root, 'cordis.patch.yml'), 'utf8'))
    if (!Array.isArray(parsed)) throw new TypeError('base patch must parse to a patch list')
    const rows = parsed.flatMap((patch): Record<string, unknown>[] =>
      typeof patch === 'object' && patch !== null
        ? (patch as { insert?: Record<string, unknown>[] }).insert ?? []
        : [],
    )
    // One POSIX shell stack mounts unconditionally; the PowerShell twin and
    // its Windows-only executor do not ship.
    for (const id of ['bash-sandbox', 'tool-bash'] as const) {
      const row = rows.find(candidate => candidate.id === id)
      if (row === undefined) throw new Error(`base patch must mount ${id}`)
      expect(row.disabled, `${id} mounts on every host`).toBeUndefined()
    }
    for (const id of ['pwsh-sandbox', 'tool-pwsh'] as const) {
      expect(rows.find(candidate => candidate.id === id), `${id} is not mounted`).toBeUndefined()
    }
    // The platform layer folded into these rows: no separate patch file ships.
    expect(existsSync(resolve(root, 'windows.cordis.patch.yml'))).toBe(false)
  })
})
