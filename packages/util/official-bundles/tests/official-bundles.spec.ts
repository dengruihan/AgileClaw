/** Shipped profile templates, and the offline catalogs that do not depend on installed provider packages or registry requests. */

import { describe, expect, it } from 'vitest'
import {
  CONNECTOR_BUNDLES, DEFAULT_PROFILE_BUNDLES, EXPERIMENTAL_BUNDLES, EXTENSION_BUNDLES, HIDDEN_BUNDLES,
  INSTALLATION_OWNED_PROFILE_TUPLES, MORE_BUNDLES, OFFICIAL_CONNECTOR_CATALOG, OFFICIAL_ON_DEMAND_CATALOG,
  ON_DEMAND_BUNDLES, OPTIONAL_BUNDLES, PROFILE_TEMPLATES, RETIRED_BUNDLES,
} from '../src/index.ts'

describe('Official catalogs', () => {
  it('ships no on-demand native integration', () => {
    expect(ON_DEMAND_BUNDLES).toEqual([])
    expect(OFFICIAL_ON_DEMAND_CATALOG).toEqual([])
  })

  it.each([
    ['on-demand', ON_DEMAND_BUNDLES, OFFICIAL_ON_DEMAND_CATALOG],
    ['connector', CONNECTOR_BUNDLES, OFFICIAL_CONNECTOR_CATALOG],
  ] as const)('embeds offline localized metadata for each %s bundle in list order', (_list, names, catalog) => {
    expect(catalog.map(entry => entry.packageName)).toEqual(names)
    for (const entry of catalog) {
      expect(entry.meta.icon).toMatch(/^data:image\/svg\+xml;base64,/)
      for (const text of [entry.meta.title, entry.meta.description]) {
        expect(text.en).toMatch(/\S/)
        expect(text.zh).toMatch(/\S/)
      }
      expect(entry).not.toHaveProperty('version')
    }
  })
})

describe('Optional custom plugin index bundle', () => {
  it('ships disabled by default and carries the Experimental badge', () => {
    const market = '@agileclaw/dsh-experimental-plugin-market-bundle'
    expect(OPTIONAL_BUNDLES).toContain(market)
    expect(EXPERIMENTAL_BUNDLES.has(market)).toBe(true)
    expect(HIDDEN_BUNDLES.has(market)).toBe(false)
    for (const template of Object.values(PROFILE_TEMPLATES)) {
      expect(template.bundles).not.toContain(market)
    }
  })
})

describe('Retired bundles', () => {
  it('never names a bundle a template or bundle list still ships', () => {
    const shipped = new Set([
      ...Object.values(PROFILE_TEMPLATES).flatMap(template => template.bundles),
      ...Object.values(INSTALLATION_OWNED_PROFILE_TUPLES).flat(),
      ...DEFAULT_PROFILE_BUNDLES,
      ...OPTIONAL_BUNDLES,
      ...ON_DEMAND_BUNDLES,
      ...CONNECTOR_BUNDLES,
      ...HIDDEN_BUNDLES,
      ...EXTENSION_BUNDLES,
      ...MORE_BUNDLES,
      ...EXPERIMENTAL_BUNDLES,
    ])
    expect([...RETIRED_BUNDLES].filter(name => shipped.has(name))).toEqual([])
  })
})

describe('Shipped profile templates', () => {
  it('stack each mode bundle on base', () => {
    expect(PROFILE_TEMPLATES).toEqual({
      web: { bundles: ['@agileclaw/dsh-base', '@agileclaw/dsh-web-app'] },
      headless: { bundles: ['@agileclaw/dsh-base', '@agileclaw/dsh-headless'] },
    })
  })
})
