import { describe, expect, it } from 'vitest'
import { LEGACY_MANIFEST_KEY, MANIFEST_KEY, normalizeManifestBrand, withCurrentBrandKey } from '../src/manifest-keys.ts'

const bundle = { bundle: { patch: './cordis.patch.yml' } }

describe('manifest brand keys', () => {
  it('names the current and pre-rename spellings', () => {
    expect(MANIFEST_KEY).toBe('agileclaw')
    expect(LEGACY_MANIFEST_KEY).toBe('dsh')
  })

  it('maps a primary-only declaration onto the canonical member', () => {
    const manifest = { name: 'plugin', agileclaw: bundle }
    expect(normalizeManifestBrand(manifest)).toEqual({ name: 'plugin', agileclaw: bundle, dsh: bundle })
  })

  it('returns a legacy-only manifest unchanged', () => {
    const manifest = { name: 'plugin', dsh: bundle }
    expect(normalizeManifestBrand(manifest)).toBe(manifest)
  })

  it('keeps the primary declaration when a manifest declares both', () => {
    const primary = { bundle: { patch: './primary.yml' } }
    const legacy = { bundle: { patch: './legacy.yml' } }
    expect(normalizeManifestBrand({ agileclaw: primary, dsh: legacy })).toEqual({ agileclaw: primary, dsh: primary })
  })

  it('maps engines.agileclaw onto engines.dsh and keeps other engine ranges', () => {
    expect(normalizeManifestBrand({ engines: { agileclaw: '>=1', node: '>=24' } }))
      .toEqual({ engines: { agileclaw: '>=1', node: '>=24', dsh: '>=1' } })
  })

  it('keeps a legacy engines.dsh requirement and an unrelated engines object unchanged', () => {
    const legacy = { engines: { dsh: '>=1' } }
    expect(normalizeManifestBrand(legacy)).toEqual(legacy)
    const unrelated = { engines: { node: '>=24' } }
    expect(normalizeManifestBrand(unrelated)).toBe(unrelated)
  })

  it('ignores non-object engines values and returns a manifest with neither spelling unchanged', () => {
    const manifest = { engines: ['not', 'an', 'object'] }
    expect(normalizeManifestBrand(manifest)).toBe(manifest)
    expect(normalizeManifestBrand({ engines: null })).toEqual({ engines: null })
  })

  it('maps both spellings together and does not mutate the input', () => {
    const manifest = { agileclaw: bundle, engines: { agileclaw: '^0.2.0' } }
    const normalized = normalizeManifestBrand(manifest)
    expect(normalized).toEqual({ agileclaw: bundle, dsh: bundle, engines: { agileclaw: '^0.2.0', dsh: '^0.2.0' } })
    expect(manifest).toEqual({ agileclaw: bundle, engines: { agileclaw: '^0.2.0' } })
  })
})

describe('manifest brand writes', () => {
  it('writes a normalized manifest under the current key alone', () => {
    const manifest = normalizeManifestBrand({ name: 'profile', agileclaw: bundle, engines: { agileclaw: '^0.2.0' } })
    expect(withCurrentBrandKey(manifest)).toEqual({ name: 'profile', agileclaw: bundle, engines: { agileclaw: '^0.2.0' } })
  })

  it('rewrites a manifest that declares only the previous key', () => {
    expect(withCurrentBrandKey({ name: 'profile', dsh: bundle, engines: { dsh: '^0.2.0', node: '>=24' } }))
      .toEqual({ name: 'profile', agileclaw: bundle, engines: { agileclaw: '^0.2.0', node: '>=24' } })
  })

  it('rewrites a manifest that declares the runtime requirement alone', () => {
    expect(withCurrentBrandKey({ name: 'plugin', engines: { dsh: '^0.2.0' } }))
      .toEqual({ name: 'plugin', engines: { agileclaw: '^0.2.0' } })
  })

  it('returns a manifest with neither key unchanged, keeps a current-key manifest as given, and never mutates', () => {
    const manifest = { name: 'plain', engines: { node: '>=24' } }
    expect(withCurrentBrandKey(manifest)).toBe(manifest)
    const current = { agileclaw: bundle, engines: { agileclaw: '^0.2.0' } }
    expect(withCurrentBrandKey(current)).toBe(current)
    expect(current).toEqual({ agileclaw: bundle, engines: { agileclaw: '^0.2.0' } })
    const legacy = { dsh: bundle }
    withCurrentBrandKey(legacy)
    expect(legacy).toEqual({ dsh: bundle })
  })
})
