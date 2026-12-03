/** Committed brand raster dimensions, corner treatment, and the maskable safe zone. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  APP_ICON_VARIANTS, BADGE_VARIANTS, FAVICON_VARIANTS, ICON_OUTPUT_DIRECTORY, MASKABLE_ARTWORK_SCALE,
  MASKABLE_SAFE_RADIUS_RATIO, MASTER_SOURCE, renderDerivative, renderMaskable,
} from '../scripts/render-app-icons.ts'
import { pngSize } from './png-size.ts'

/** Workspace root, the anchor for the Client badge paths the generator writes. */
const WORKSPACE_ROOT = fileURLToPath(new URL('../../../', import.meta.url))

/** Decoded edges, corner alphas, and the radius of the emblem artwork within one icon. */
async function measure(png: Buffer) {
  const { default: sharp } = await import('sharp')
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const size = info.width
  const channels = info.channels
  const alpha = (x: number, y: number): number => data[(y * size + x) * channels + 3]!
  // The rounded variants carry the master's own ground; sample it on an opaque
  // edge and treat everything that leaves it as artwork.
  const groundAt = (Math.floor(size / 2) * size + 2) * channels
  const sample = [data[groundAt]!, data[groundAt + 1]!, data[groundAt + 2]!] as const
  const ground = sample.every(value => value === 0)
    ? [6, 32, 24] as const
    : sample
  let artwork = 0
  let radius = 0
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (alpha(x, y) < 251) continue
      const at = (y * size + x) * channels
      const distance = Math.hypot(data[at]! - ground[0], data[at + 1]! - ground[1], data[at + 2]! - ground[2])
      if (distance <= 40) continue
      artwork += 1
      radius = Math.max(radius, Math.hypot(x - (size - 1) / 2, y - (size - 1) / 2))
    }
  }
  const edge = Math.floor(size / 2)
  return {
    size,
    artwork,
    radius,
    corners: [alpha(0, 0), alpha(size - 1, 0), alpha(0, size - 1), alpha(size - 1, size - 1)],
    edges: [alpha(edge, 0), alpha(size - 1, edge), alpha(edge, size - 1), alpha(0, edge)],
  }
}

describe('brand raster assets', () => {
  it('ships every install icon and favicon at its declared edge', async () => {
    for (const variant of APP_ICON_VARIANTS) {
      expect(pngSize(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))))
        .toEqual([variant.size, variant.size])
    }
    for (const variant of FAVICON_VARIANTS) {
      expect(pngSize(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))))
        .toEqual([variant.size, variant.size])
    }
  })

  it('rounds only the launchers that show the artwork without a mask', async () => {
    for (const variant of [...APP_ICON_VARIANTS, ...FAVICON_VARIANTS]) {
      const image = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file)))
      const rounded = 'kind' in variant ? variant.kind === 'rounded' : true
      expect(image.corners, variant.file).toEqual(Array.from({ length: 4 }, () => rounded ? 0 : 255))
      expect(image.edges, variant.file).toEqual([255, 255, 255, 255])
      expect(image.artwork, variant.file).toBeGreaterThan(0)
    }
  })

  it('scales the maskable artwork inside the platform safe circle', async () => {
    const masked = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-maskable-512.png')))
    const unmasked = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-512.png')))
    expect(masked.radius).toBeLessThanOrEqual(MASKABLE_SAFE_RADIUS_RATIO * masked.size)
    expect(masked.radius / unmasked.radius).toBeCloseTo(MASKABLE_ARTWORK_SCALE, 1)
  })

  it('keeps the maskable border as the artwork\'s own ground', async () => {
    const { default: sharp } = await import('sharp')
    const master = await readFile(MASTER_SOURCE)
    const corner = await sharp(master).resize(512, 512, { kernel: 'lanczos3' }).raw().toBuffer()
    const maskable = await sharp(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-maskable-512.png')))
      .raw()
      .toBuffer()
    // No synthetic colour: the border is the same image at full size, so its
    // corner matches the master's corner within the resize round trip.
    expect(Math.abs(maskable[0]! - corner[0]!)).toBeLessThan(3)
    expect(Math.abs(maskable[1]! - corner[1]!)).toBeLessThan(3)
    expect(Math.abs(maskable[2]! - corner[2]!)).toBeLessThan(3)
  })

  it('keeps fractional alpha coverage along the rounded corners', async () => {
    const { default: sharp } = await import('sharp')
    const { data, info } = await sharp(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-512.png')))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    let partial = 0
    for (let index = 3; index < data.length; index += info.channels) {
      if (data[index]! > 8 && data[index]! < 247) partial += 1
    }
    expect(partial).toBeGreaterThan(300)
  })

  it('ships assets that are byte-identical to the mechanical derivative', async () => {
    const master = await readFile(MASTER_SOURCE)
    const { default: sharp } = await import('sharp')
    const info = await sharp(master).metadata()
    expect([info.width, info.height]).toEqual([1024, 1024])
    // Each committed file is exactly what the generator writes; nothing was
    // repainted, keyed, or sharpened after the resize.
    for (const variant of APP_ICON_VARIANTS) {
      const expected = variant.kind === 'maskable'
        ? await renderMaskable(master, variant.size)
        : await renderDerivative(master, variant.size, variant.kind === 'rounded')
      expect(expected.equals(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))), variant.file).toBe(true)
    }
    for (const variant of FAVICON_VARIANTS) {
      expect((await renderDerivative(master, variant.size, true))
        .equals(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))), variant.file).toBe(true)
    }
    for (const variant of BADGE_VARIANTS) {
      const committed = await readFile(join(WORKSPACE_ROOT, variant.directory, variant.file))
      expect((await renderDerivative(master, variant.size, true)).equals(committed), variant.file).toBe(true)
    }
    expect((await readFile(join(WORKSPACE_ROOT, 'docs/agileclaw/brand/preview/linglong-dark.png')))
      .equals(master), 'preview/linglong-dark.png').toBe(true)
  })

  it('rejects non-PNG bytes and incomplete image headers', () => {
    expect(() => pngSize(Buffer.from('<svg/>'))).toThrow(/PNG IHDR/)
    expect(() => pngSize(Buffer.alloc(33))).toThrow(/PNG IHDR/)
  })
})
