/**
 * Derive every raster brand asset from the master artwork.
 *
 * `docs/agileclaw/brand/linglong-reference.png` is the artwork. Nothing here
 * draws: each output is a resize of the master, optionally rounded at the
 * 230/1024 launcher corner, or scaled onto the sampled ground colour for the
 * maskable icon. The install icons, the two favicons and the small badges the
 * Client packages render all come from this one file.
 *
 * Rerun `pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons` after
 * the master changes.
 * @module render-app-icons
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The master artwork every derivative resizes. */
export const MASTER_SOURCE = fileURLToPath(new URL('../../../docs/agileclaw/brand/linglong-reference.png', import.meta.url))

/** Directory the generated install icons and favicons are committed to. */
export const ICON_OUTPUT_DIRECTORY = fileURLToPath(new URL('../public/', import.meta.url))

/** Master edge in pixels; every transform is expressed against it. */
const MASTER_EDGE = 1024

/** Corner radius in master units, matching `apps/web/assets/app-tile-macos.svg`. */
const TILE_CORNER_RADIUS = 230

/** Samples per output pixel along each axis before reduction. */
const RENDER_SCALE = 4

/**
 * Fraction of the maskable icon the artwork keeps: the platform may crop the
 * border outside it. `pwa-manifest.e2e.ts` checks the committed icon against
 * that circle.
 */
export const MASKABLE_ARTWORK_SCALE = 0.82

/** Radius a platform mask is guaranteed to show, as a fraction of the icon edge. */
export const MASKABLE_SAFE_RADIUS_RATIO = 0.4

/** One committed install icon: the manifest or link member it serves and its edge in pixels. */
export interface AppIconVariant {
  /** File name inside `public/`. */
  readonly file: string
  /** Square edge in pixels. */
  readonly size: number
  /** Target rendering; `tile` is an opaque square for system masking. */
  readonly kind: 'rounded' | 'tile' | 'maskable'
}

/**
 * Install icons the Web application ships. Chrome requires the 192px and 512px
 * raster pair to offer installation. Platforms that apply their own masks
 * receive a separate opaque maskable icon; Safari prefers the linked Apple touch icon.
 */
export const APP_ICON_VARIANTS: readonly AppIconVariant[] = [
  { file: 'icon-192.png', size: 192, kind: 'rounded' },
  { file: 'icon-512.png', size: 512, kind: 'rounded' },
  { file: 'icon-maskable-512.png', size: 512, kind: 'maskable' },
  { file: 'apple-touch-icon.png', size: 180, kind: 'tile' },
]

/** Browser tab icons, both resized from the same master. */
export const FAVICON_VARIANTS = [
  { file: 'favicon-32.png', size: 32 },
  { file: 'favicon-16.png', size: 16 },
] as const

/** One Client badge: the package that renders it, its file name, and its pixel edge. */
export interface BadgeVariant {
  /** Package asset directory the badge is committed to. */
  readonly directory: string
  /** File name inside that directory. */
  readonly file: string
  /** Square edge in pixels. */
  readonly size: number
}

/** Badges the Client packages render, all resized from the master. */
export const BADGE_VARIANTS: readonly BadgeVariant[] = [
  { directory: 'packages/client/ui-primitives/src/client/assets', file: 'linglong-badge.png', size: 24 },
  { directory: 'packages/client/ui-primitives/src/client/assets', file: 'linglong-badge@2x.png', size: 48 },
  { directory: 'packages/client/ui-primitives/src/client/assets', file: 'linglong-badge@3x.png', size: 72 },
  { directory: 'packages/client/ui-chat/src/client/assets', file: 'linglong-badge.png', size: 28 },
  { directory: 'packages/client/ui-chat/src/client/assets', file: 'linglong-badge@2x.png', size: 56 },
  { directory: 'packages/client/ui-brand-official/src/client/assets', file: 'linglong-decoration.png', size: 384 },
]

/** Workspace root, the anchor for every package asset path. */
const WORKSPACE_ROOT = fileURLToPath(new URL('../../../', import.meta.url))

/** An SVG mask that keeps a rounded square of `edge` pixels. */
function roundedMask(edge: number): Buffer {
  const radius = Math.round(TILE_CORNER_RADIUS * edge / MASTER_EDGE)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${String(edge)}" height="${String(edge)}">`
    + `<rect width="${String(edge)}" height="${String(edge)}" rx="${String(radius)}" ry="${String(radius)}" fill="#fff"/></svg>`)
}

/**
 * Resize the master to a square edge, optionally rounding its corners.
 * @param master - the master artwork bytes.
 * @param size - output edge in pixels.
 * @param rounded - whether the launcher corner is clipped transparent.
 * @returns the PNG bytes.
 */
export async function renderDerivative(master: Buffer, size: number, rounded: boolean): Promise<Buffer> {
  const { default: sharp } = await import('sharp')
  const edge = size * RENDER_SCALE
  const resized = await sharp(master).resize(edge, edge, { kernel: 'lanczos3' }).png().toBuffer()
  const cut = rounded
    ? await sharp(resized).composite([{ input: roundedMask(edge), blend: 'dest-in' }]).png().toBuffer()
    : resized
  return sharp(cut).resize(size, size, { kernel: 'lanczos3' }).png({ palette: false, compressionLevel: 9, effort: 10 }).toBuffer()
}

/**
 * Scale the master into a maskable icon: the artwork at {@link MASKABLE_ARTWORK_SCALE}
 * centred on the same image at full size, so the border a platform mask may crop
 * is the artwork's own ground and no synthetic colour enters the file.
 * @param master - the master artwork bytes.
 * @param size - output edge in pixels.
 * @returns the opaque PNG bytes.
 */
export async function renderMaskable(master: Buffer, size: number): Promise<Buffer> {
  const { default: sharp } = await import('sharp')
  const edge = size * RENDER_SCALE
  const artworkEdge = Math.round(edge * MASKABLE_ARTWORK_SCALE)
  const artwork = await sharp(master).resize(artworkEdge, artworkEdge, { kernel: 'lanczos3' }).png().toBuffer()
  const offset = Math.round((edge - artworkEdge) / 2)
  const canvas = await sharp(master)
    .resize(edge, edge, { kernel: 'lanczos3' })
    .composite([{ input: artwork, left: offset, top: offset }])
    .png()
    .toBuffer()
  return sharp(canvas).resize(size, size, { kernel: 'lanczos3' }).png({ palette: false, compressionLevel: 9, effort: 10 }).toBuffer()
}

/**
 * Render every install icon and favicon from the master.
 * @param master - the master artwork bytes.
 * @returns one PNG per {@link APP_ICON_VARIANTS} entry, then one per {@link FAVICON_VARIANTS} entry.
 */
export async function renderAppIcons(master: Buffer): Promise<readonly { file: string; png: Buffer }[]> {
  const icons: { file: string; png: Buffer }[] = []
  for (const variant of APP_ICON_VARIANTS) {
    icons.push({
      file: variant.file,
      png: variant.kind === 'maskable'
        ? await renderMaskable(master, variant.size)
        : await renderDerivative(master, variant.size, variant.kind === 'rounded'),
    })
  }
  for (const variant of FAVICON_VARIANTS) {
    icons.push({ file: variant.file, png: await renderDerivative(master, variant.size, true) })
  }
  return icons
}

/**
 * Render the badges the Client packages render.
 * @param master - the master artwork bytes.
 * @returns one PNG per {@link BADGE_VARIANTS} entry, with its target directory.
 */
export async function renderBadges(master: Buffer): Promise<readonly { variant: BadgeVariant; png: Buffer }[]> {
  const badges: { variant: BadgeVariant; png: Buffer }[] = []
  for (const variant of BADGE_VARIANTS) {
    badges.push({ variant, png: await renderDerivative(master, variant.size, true) })
  }
  return badges
}

async function main(): Promise<void> {
  const master = await readFile(MASTER_SOURCE)
  const icons = await renderAppIcons(master)
  for (const { file, png } of icons) {
    await writeFile(resolve(ICON_OUTPUT_DIRECTORY, file), png)
  }
  const badges = await renderBadges(master)
  for (const { variant, png } of badges) {
    await writeFile(resolve(WORKSPACE_ROOT, variant.directory, variant.file), png)
  }
  console.info(`brand assets: wrote ${icons.map(icon => icon.file).join(', ')} and ${String(badges.length)} badge(s)`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
