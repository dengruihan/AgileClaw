/** Committed brand raster dimensions, corner treatment, and the maskable safe zone. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APP_ICON_VARIANTS, FAVICON_VARIANTS, ICON_OUTPUT_DIRECTORY, MASKABLE_ARTWORK_SCALE,
  MASKABLE_SAFE_RADIUS_RATIO, MASTER_GROUND, MASTER_SOURCE, renderDerivative, renderMaskable,
} from '../scripts/render-app-icons.ts'
import { pngSize } from './png-size.ts'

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

  it('fills the maskable canvas with the sampled ground', async () => {
    const { default: sharp } = await import('sharp')
    const { data } = await sharp(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-maskable-512.png')))
      .raw()
      .toBuffer({ resolveWithObject: true })
    const expected = [1, 3, 5].map(index => Number.parseInt(MASTER_GROUND.slice(index, index + 2), 16))
    expect([data[0], data[1], data[2]]).toEqual(expected)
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

  it('derives every output from the master by resize only', async () => {
    const master = await readFile(MASTER_SOURCE)
    const { default: sharp } = await import('sharp')
    const info = await sharp(master).metadata()
    expect([info.width, info.height]).toEqual([1024, 1024])
    // A flat resize of the master keeps its own ground in the corner pixel.
    const resized = await renderDerivative(master, 64, false)
    const maskable = await renderMaskable(master, 64)
    const corner = await sharp(resized).raw().toBuffer({ resolveWithObject: true })
    const fill = await sharp(maskable).raw().toBuffer({ resolveWithObject: true })
    expect(corner.info.width).toBe(64)
    expect(fill.info.width).toBe(64)
    // The maskable canvas corner is the sampled ground, not the master's.
    expect([fill.data[0], fill.data[1], fill.data[2]]).toEqual([6, 32, 24])
    expect([corner.data[0], corner.data[1], corner.data[2]]).not.toEqual([6, 32, 24])
  })

  it('rejects non-PNG bytes and incomplete image headers', () => {
    expect(() => pngSize(Buffer.from('<svg/>'))).toThrow(/PNG IHDR/)
    expect(() => pngSize(Buffer.alloc(33))).toThrow(/PNG IHDR/)
  })
})
