/**
 * Render the install icons of the Web application from the jade tile and the
 * rendered Linglong hero.
 *
 * The tile (`apps/web/assets/app-tile.svg`) supplies the dark jade ground; the
 * transparent hero cutout from the brand artwork is composited over it at a
 * fixed optical scale. The bare favicon has no background, and the mark's edges
 * can be cropped by a launcher mask. The generic 192px and 512px icons have
 * transparent rounded corners matching the macOS tile. Safari prefers the
 * linked Apple touch icon, which stays square for system masking. The maskable
 * variant keeps the tile to the edges and scales the hero inside the platform's
 * safe zone, so no platform mask meets a seam.
 *
 * The committed PNGs are the output; rerun
 * `pnpm --filter @agileclaw/dsh-web-frontend run render:app-icons` after the
 * tile or the hero artwork changes.
 * @module render-app-icons
 */

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Vector source of the icon ground; 1024 units square, the icon canvas itself. */
export const TILE_SOURCE = fileURLToPath(new URL('../assets/app-tile.svg', import.meta.url))

/** Transparent hero render composited over the ground, from the brand artwork. */
export const HERO_SOURCE = fileURLToPath(new URL('../../../docs/agileclaw/brand/linglong-hero-cutout.png', import.meta.url))

/** Directory the generated PNGs are committed to. */
export const ICON_OUTPUT_DIRECTORY = fileURLToPath(new URL('../public/', import.meta.url))

/** Tile edge in source units; every render density is expressed against it. */
const TILE_EDGE = 1024

/** Corner radius in source units, matching `apps/web/assets/app-tile-macos.svg`. */
const TILE_CORNER_RADIUS = 230

/** Samples per output pixel along each axis before reduction. */
const RENDER_SCALE = 4

/** Hero height as a fraction of the tile edge in the unmasked variants. */
export const HERO_SCALE = 0.74

/** Hero centre height as a fraction of the tile edge; the feet sit below it. */
const HERO_CENTER_Y = 0.565

/**
 * Fraction of a maskable icon the hero keeps: the platform may crop the border
 * outside it. `pwa-manifest.e2e.ts` checks the committed artwork against that circle.
 */
export const MASKABLE_ARTWORK_SCALE = 0.75

/** Radius a platform mask is guaranteed to show, as a fraction of the icon edge. */
export const MASKABLE_SAFE_RADIUS_RATIO = 0.4

/** End of the source document; the tile body is wrapped for the rounded variant. */
const SOURCE_DEFINITIONS = '</defs>'

/** Source root element, replaced when a variant needs a different canvas. */
const SOURCE_ROOT = /^<svg[^>]*>/u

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

/**
 * Return the tile document unchanged: the tile is already the icon canvas.
 * @param source - complete `app-tile.svg` document.
 * @returns the same document, so every variant starts from one canvas.
 */
export function tileDocument(source: string): string {
  if (!SOURCE_ROOT.test(source.trim())) throw new Error('app icons: the tile source has no root element')
  if (!source.includes(SOURCE_DEFINITIONS)) throw new Error('app icons: the tile source has no definitions element')
  return source
}

/**
 * Round the generic install tile for launchers that display it without a mask.
 * @param source - complete `app-tile.svg` document.
 * @returns an SVG document with transparent rounded corners around the tile.
 */
export function roundedDocument(source: string): string {
  const tile = tileDocument(source)
  const cut = tile.lastIndexOf(SOURCE_DEFINITIONS) + SOURCE_DEFINITIONS.length
  return `${tile.slice(0, cut - SOURCE_DEFINITIONS.length)}<clipPath id="install-tile-clip"><rect`
    + ` width="${String(TILE_EDGE)}" height="${String(TILE_EDGE)}" rx="${String(TILE_CORNER_RADIUS)}"/></clipPath></defs>`
    + `<g clip-path="url(#install-tile-clip)">${tile.slice(cut).replace(/<\/svg>\s*$/u, '')}</g></svg>`
}

/** Hero edge and centre in source units for one variant. */
function heroBox(kind: AppIconVariant['kind']): { edge: number; top: number } {
  const scale = kind === 'maskable' ? MASKABLE_ARTWORK_SCALE : 1
  const edge = TILE_EDGE * HERO_SCALE * scale
  return { edge, top: TILE_EDGE * HERO_CENTER_Y - edge / 2 }
}

/**
 * Compose one icon: the tile ground, then the hero cutout centred over it.
 * @param source - complete `app-tile.svg` document.
 * @param hero - transparent hero PNG bytes.
 * @param variant - the icon to render.
 * @returns the PNG bytes at the variant's edge.
 */
async function renderIcon(
  source: string,
  hero: Buffer,
  variant: AppIconVariant,
): Promise<Buffer> {
  const { default: sharp } = await import('sharp')
  const renderSize = variant.size * RENDER_SCALE
  const document = variant.kind === 'rounded' ? roundedDocument(source) : tileDocument(source)
  const ground = await sharp(Buffer.from(document), { density: 72 * renderSize / TILE_EDGE })
    .resize(renderSize, renderSize)
    .png()
    .toBuffer()
  const { edge, top } = heroBox(variant.kind)
  const heroEdge = Math.round(edge * renderSize / TILE_EDGE)
  const placed = await sharp(hero)
    .resize(heroEdge, heroEdge, { fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer()
  const { height } = await sharp(placed).metadata()
  const composited = await sharp(ground)
    .composite([{
      input: placed,
      left: Math.round((renderSize - heroEdge) / 2),
      top: Math.round(top * renderSize / TILE_EDGE + (heroEdge - (height ?? heroEdge))),
      blend: 'over',
    }])
    .png()
    .toBuffer()
  // Maximum deflate effort: the photographed hero stays under the size a
  // launcher icon should ship at.
  return sharp(composited)
    .resize(variant.size, variant.size, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9, effort: 10 })
    .toBuffer()
}

/**
 * Render every install icon from the tile source and the hero cutout.
 * @param source - complete `app-tile.svg` document.
 * @param hero - transparent hero PNG bytes.
 * @returns one PNG per {@link APP_ICON_VARIANTS} entry, in declaration order.
 */
export async function renderAppIcons(
  source: string,
  hero: Buffer,
): Promise<readonly { variant: AppIconVariant; png: Buffer }[]> {
  const icons: { variant: AppIconVariant; png: Buffer }[] = []
  for (const variant of APP_ICON_VARIANTS) {
    icons.push({ variant, png: await renderIcon(source, hero, variant) })
  }
  return icons
}

async function main(): Promise<void> {
  const [source, hero] = await Promise.all([readFile(TILE_SOURCE, 'utf8'), readFile(HERO_SOURCE)])
  const icons = await renderAppIcons(source, hero)
  for (const { variant, png } of icons) {
    await writeFile(resolve(ICON_OUTPUT_DIRECTORY, variant.file), png)
  }
  console.info(`app icons: wrote ${icons.map(icon => icon.variant.file).join(', ')} to ${ICON_OUTPUT_DIRECTORY}`)
}

if (process.argv[1] !== undefined && import.meta.filename === resolve(process.argv[1])) await main()
