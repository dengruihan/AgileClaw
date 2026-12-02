/**
 * Render the install icons of the Web application from the official
 * application tile.
 *
 * This script rasterizes the official application tile
 * (`apps/web/assets/app-tile.svg`) — a flat jade fox on a solid pale-jade
 * ground — into the committed PNGs under `public/`. The bare favicon has no
 * background, and the mark's edges can be cropped by a launcher mask, so the
 * rounded variants clip the tile's 230/1024 corner and the maskable variant
 * scales the artwork inside the platform's safe zone while keeping the ground
 * to the edges.
 *
 * The committed PNGs are the output; rerun
 * `pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons` after the
 * tile artwork changes.
 * @module render-app-icons
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Vector source of the install icons; 1024 units square, the icon canvas itself. */
export const TILE_SOURCE = fileURLToPath(new URL('../assets/app-tile.svg', import.meta.url))

/** Directory the generated PNGs are committed to. */
export const ICON_OUTPUT_DIRECTORY = fileURLToPath(new URL('../public/', import.meta.url))

/** Tile edge in source units; every render density is expressed against it. */
const TILE_EDGE = 1024

/** Corner radius in source units, matching `apps/web/assets/app-tile-macos.svg`. */
const TILE_CORNER_RADIUS = 230

/** Samples per output pixel along each axis before reduction. */
const RENDER_SCALE = 4

/** Density at which the source's own 1:1 scale renders. */
const SOURCE_DENSITY = 72

/**
 * Fraction of a maskable icon the artwork keeps: the platform may crop the
 * border outside it. `pwa-manifest.e2e.ts` checks the committed artwork against
 * that circle.
 */
export const MASKABLE_ARTWORK_SCALE = 0.82

/** Radius a platform mask is guaranteed to show, as a fraction of the icon edge. */
export const MASKABLE_SAFE_RADIUS_RATIO = 0.4

/** Source root element. */
const SOURCE_ROOT = /^<svg[^>]*>/u

/** Group carrying the tile's scale and offset; the maskable variant wraps it. */
const TILE_STAGE = /<g id="tile-stage" transform="([^"]*)">/u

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

function assertTile(source: string): string {
  if (!SOURCE_ROOT.test(source.trim())) throw new Error('app icons: the tile source has no root element')
  if (!TILE_STAGE.test(source)) throw new Error('app icons: the tile source has no stage group')
  return source
}

/**
 * Return the tile document unchanged: the tile is already the icon canvas.
 * @param source - complete `app-tile.svg` document.
 * @returns the same document, so every variant starts from one canvas.
 */
export function tileDocument(source: string): string {
  return assertTile(source)
}

/**
 * Round the tile for launchers that display it without a mask.
 * @param source - complete `app-tile.svg` document.
 * @returns an SVG document with transparent rounded corners around the tile.
 */
export function roundedDocument(source: string): string {
  const tile = tileDocument(source)
  const root = SOURCE_ROOT.exec(tile.trim())
  if (root === null) throw new Error('app icons: the tile source has no root element')
  const clip = '<defs><clipPath id="install-tile-clip"><rect'
    + ` width="${String(TILE_EDGE)}" height="${String(TILE_EDGE)}" rx="${String(TILE_CORNER_RADIUS)}"/></clipPath></defs>`
  const body = tile.slice(root[0].length).replace(/<\/svg>\s*$/u, '')
  return `${root[0]}${clip}<g clip-path="url(#install-tile-clip)">${body}</g></svg>`
}

/**
 * Rewrite the tile into a maskable icon. The ground keeps its own extent, so a
 * platform mask never meets a seam; only the artwork scales into the safe zone.
 * @param source - complete `app-tile.svg` document.
 * @returns an SVG document whose artwork survives a circular mask whole.
 */
export function maskableDocument(source: string): string {
  const tile = tileDocument(source)
  const scale = `translate(${String(TILE_EDGE / 2)} ${String(TILE_EDGE / 2)})`
    + ` scale(${String(MASKABLE_ARTWORK_SCALE)})`
    + ` translate(${String(-TILE_EDGE / 2)} ${String(-TILE_EDGE / 2)})`
  const stage = TILE_STAGE.exec(tile)
  if (stage === null) throw new Error('app icons: the tile source has no stage group')
  return tile
    .replace(stage[0], `<g transform="${scale}">${stage[0]}`)
    .replace(/<\/svg>\s*$/u, '</g></svg>')
}

/**
 * Rasterize one rewritten document at a square edge.
 * @param document - output of {@link tileDocument}, {@link roundedDocument} or {@link maskableDocument}.
 * @param size - square edge in pixels.
 * @returns the PNG bytes.
 */
async function renderPng(document: string, size: number): Promise<Buffer> {
  const { default: sharp } = await import('sharp')
  const renderSize = Math.max(TILE_EDGE, size * RENDER_SCALE)
  const raster = await sharp(Buffer.from(document), { density: SOURCE_DENSITY * renderSize / TILE_EDGE })
    .png()
    .toBuffer()
  return sharp(raster)
    .resize(size, size, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, effort: 10 })
    .toBuffer()
}

function documentForVariant(source: string, kind: AppIconVariant['kind']): string {
  switch (kind) {
    case 'rounded': return roundedDocument(source)
    case 'tile': return tileDocument(source)
    case 'maskable': return maskableDocument(source)
  }
}

/**
 * Render every install icon from the tile source.
 * @param source - complete `app-tile.svg` document.
 * @returns one PNG per {@link APP_ICON_VARIANTS} entry, in declaration order.
 */
export async function renderAppIcons(source: string): Promise<readonly { variant: AppIconVariant; png: Buffer }[]> {
  return Promise.all(APP_ICON_VARIANTS.map(async variant => ({
    variant,
    png: await renderPng(documentForVariant(source, variant.kind), variant.size),
  })))
}

async function main(): Promise<void> {
  const icons = await renderAppIcons(await readFile(TILE_SOURCE, 'utf8'))
  await Promise.all(icons.map(async ({ variant, png }) => {
    await writeFile(resolve(ICON_OUTPUT_DIRECTORY, variant.file), png)
  }))
  console.info(`app icons: wrote ${icons.map(icon => icon.variant.file).join(', ')} to ${ICON_OUTPUT_DIRECTORY}`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
