/** Committed install icon dimensions, corner treatment, and the maskable safe zone. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APP_ICON_VARIANTS, ICON_OUTPUT_DIRECTORY, MASKABLE_ARTWORK_SCALE, MASKABLE_SAFE_RADIUS_RATIO,
  TILE_SOURCE, maskableDocument, roundedDocument, tileDocument,
} from '../scripts/render-app-icons.ts'
import { pngSize } from './png-size.ts'

/** Ground colour sampled from an opaque edge, used to separate the artwork from the tile. */
const GROUND_SAMPLE_OFFSET = 40

/** Decoded edges, corner alphas, and the radius of the emblem artwork within one icon. */
async function measure(png: Buffer) {
  const { default: sharp } = await import('sharp')
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const size = info.width
  const channels = info.channels
  const alpha = (x: number, y: number): number => data[(y * size + x) * channels + 3]!
  const groundAt = (Math.floor(size / 2) * size + 2) * channels
  const ground = [data[groundAt]!, data[groundAt + 1]!, data[groundAt + 2]!] as const
  let artwork = 0
  let radius = 0
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (alpha(x, y) < 251) continue
      const at = (y * size + x) * channels
      const distance = Math.hypot(data[at]! - ground[0], data[at + 1]! - ground[1], data[at + 2]! - ground[2])
      if (distance <= GROUND_SAMPLE_OFFSET) continue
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

describe('web install icons', () => {
  it('ships every declared variant at its declared edge', async () => {
    for (const variant of APP_ICON_VARIANTS) {
      expect(pngSize(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file))))
        .toEqual([variant.size, variant.size])
    }
  })

  it('rounds only the launchers that show the tile without a mask', async () => {
    for (const variant of APP_ICON_VARIANTS) {
      const image = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, variant.file)))
      const corner = variant.kind === 'rounded' ? 0 : 255
      expect(image.corners, variant.file).toEqual(Array.from({ length: 4 }, () => corner))
      expect(image.edges, variant.file).toEqual(Array.from({ length: 4 }, () => 255))
      expect(image.artwork, variant.file).toBeGreaterThan(0)
    }
  })

  it('scales the maskable artwork inside the platform safe circle', async () => {
    const masked = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-maskable-512.png')))
    const unmasked = await measure(await readFile(join(ICON_OUTPUT_DIRECTORY, 'icon-512.png')))
    expect(masked.radius).toBeLessThanOrEqual(MASKABLE_SAFE_RADIUS_RATIO * masked.size)
    expect(masked.radius / unmasked.radius).toBeCloseTo(MASKABLE_ARTWORK_SCALE, 1)
  })

  it('scales only the tile artwork for the maskable variant', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const maskable = maskableDocument(source)
    const transform = `translate(512 512) scale(${String(MASKABLE_ARTWORK_SCALE)}) translate(-512 -512)`
    expect(maskable).toContain(`<g transform="${transform}"><g id="tile-stage"`)
    expect(maskable.replace(/\s+/gu, '')).toContain('</g></g></g></svg>')
    expect(tileDocument(source)).toBe(source)
  })

  it('rounds the tile with the macOS corner geometry', async () => {
    const source = await readFile(TILE_SOURCE, 'utf8')
    const rounded = roundedDocument(source)
    expect(rounded).toContain('<clipPath id="install-tile-clip"><rect width="1024" height="1024" rx="230"/></clipPath>')
    expect(rounded).toContain('<g clip-path="url(#install-tile-clip)">')
    expect(rounded.trim().endsWith('</g></svg>')).toBe(true)
    const macos = await readFile(new URL('../assets/app-tile-macos.svg', import.meta.url), 'utf8')
    const radii = [...macos.matchAll(/<rect\b[^>]*\bwidth="1024"[^>]*\bheight="1024"[^>]*>/gu)]
      .map(rect => rect[0].match(/\brx="([^"]+)"/u)?.[1])
    expect(radii).toEqual(['230', '230', '230'])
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
    // A clipped or hard-edged corner would leave only fully opaque or fully
    // transparent pixels; the downsampled curve keeps hundreds of blends.
    expect(partial).toBeGreaterThan(300)
  })

  it('rejects non-PNG bytes and incomplete image headers', () => {
    expect(() => pngSize(Buffer.from('<svg/>'))).toThrow(/PNG IHDR/)
    expect(() => pngSize(Buffer.alloc(33))).toThrow(/PNG IHDR/)
  })

  it('fails loudly on a source without the tile it transforms', () => {
    expect(() => tileDocument('')).toThrow(/no root element/)
    expect(() => tileDocument('<svg></svg>')).toThrow(/no stage group/)
    expect(() => maskableDocument('<svg></svg>')).toThrow(/no stage group/)
  })
})
