/**
 * Brand-key compatibility for parsed package manifests.
 *
 * The product rename makes `agileclaw` the primary author-declaration key and
 * `agileclaw` under `engines` the primary runtime requirement. Packages written
 * before the rename declare `dsh` in both places, and community plugins written
 * for the previous name keep declaring `dsh`, so both spellings stay readable.
 * Readers normalize once after parsing and keep reading the canonical `dsh`
 * member, which is the in-memory field every consumer already uses; writers
 * serialize through {@link withCurrentBrandKey} so this installation's own
 * manifests carry the current key.
 *
 * @module @agileclaw/dsh-app-boot/manifest-keys
 */

/** Manifest key carrying author declarations under the current product name. */
export const MANIFEST_KEY = 'agileclaw'

/** Manifest key carrying author declarations under the previous product name. */
export const LEGACY_MANIFEST_KEY = 'dsh'

/**
 * Copy a parsed manifest so the primary brand key fills the canonical member.
 *
 * The primary spelling wins when a manifest declares both. The returned object
 * keeps the original keys and adds the canonical `dsh` member and, when the
 * manifest has an `engines` object, the canonical `engines.dsh` requirement, so
 * every existing reader resolves the same values it resolved before the rename.
 * A manifest that declares neither spelling is returned unchanged.
 * @param manifest - parsed package.json content.
 * @returns the manifest with the primary brand declarations mapped onto `dsh`.
 */
export function normalizeManifestBrand<T extends object>(manifest: T): T {
  const fields = manifest as Record<string, unknown>
  const authorFields = fields[MANIFEST_KEY]
  const engines = fields.engines
  const engineRange = isRecord(engines) ? engines[MANIFEST_KEY] : undefined
  if (authorFields === undefined && engineRange === undefined) return manifest
  const normalized: Record<string, unknown> = { ...fields }
  if (authorFields !== undefined) normalized[LEGACY_MANIFEST_KEY] = authorFields
  if (isRecord(engines) && engineRange !== undefined) normalized.engines = { ...engines, [LEGACY_MANIFEST_KEY]: engineRange }
  return normalized as T
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Copy a parsed manifest so it is written under the current brand key only.
 *
 * Readers normalize either spelling onto the canonical `dsh` member, so a manifest read and written again would
 * otherwise carry both keys. The written document keeps one: the author declarations and the runtime requirement
 * appear as `agileclaw` and `engines.agileclaw`, and the previous spellings are dropped. A manifest declared only
 * under the previous key is rewritten, which is how a profile this installation owns adopts the current name.
 * @param manifest - parsed package.json content, before or after {@link normalizeManifestBrand}.
 * @returns the manifest to serialize, unchanged when it declares neither spelling.
 */
export function withCurrentBrandKey<T extends object>(manifest: T): T {
  const fields = manifest as Record<string, unknown>
  const declarations = fields[LEGACY_MANIFEST_KEY]
  const engines = fields.engines
  const engineRange = isRecord(engines) ? engines[LEGACY_MANIFEST_KEY] : undefined
  if (declarations === undefined && engineRange === undefined) return manifest
  const written = withoutKey(fields, LEGACY_MANIFEST_KEY)
  if (declarations !== undefined) written[MANIFEST_KEY] = declarations
  if (isRecord(engines) && engineRange !== undefined) {
    written.engines = { ...withoutKey(engines, LEGACY_MANIFEST_KEY), [MANIFEST_KEY]: engineRange }
  }
  return written as T
}

/** Copy a record without one property. */
function withoutKey(fields: Record<string, unknown>, key: string): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).filter(([name]) => name !== key))
}
