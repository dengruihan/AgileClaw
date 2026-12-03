import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { chromium, type Page } from 'playwright'
import {
  APP_ICON_VARIANTS, FAVICON_VARIANTS, MASTER_GROUND, MASTER_SOURCE, MASKABLE_SAFE_RADIUS_RATIO, renderAppIcons,
} from '../scripts/render-app-icons.ts'

const DIST_ROOT = fileURLToPath(new URL('../dist', import.meta.url))

/** Corner alphas, opaque edge centres, and the emblem artwork's radius within one icon. */
async function pixels(page: Page, url: string, size: number) {
  return page.evaluate(async ({ url, size }) => {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0, size, size)
    const { data } = context.getImageData(0, 0, size, size)
    const alpha = (x: number, y: number): number => data[(y * size + x) * 4 + 3]!
    // The tile ground is sampled on an opaque edge; artwork is anything that
    // leaves that colour by more than the gradient's own range.
    const groundAt = (Math.floor(size / 2) * size + 2) * 4
    const ground = [data[groundAt]!, data[groundAt + 1]!, data[groundAt + 2]!] as const
    let artwork = 0
    let radius = 0
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (alpha(x, y) < 251) continue
        const at = (y * size + x) * 4
        const distance = Math.hypot(data[at]! - ground[0], data[at + 1]! - ground[1], data[at + 2]! - ground[2])
        if (distance <= 40) continue
        artwork += 1
        radius = Math.max(radius, Math.hypot(x - (size - 1) / 2, y - (size - 1) / 2))
      }
    }
    const edge = Math.floor(size / 2)
    return {
      width: image.naturalWidth,
      height: image.naturalHeight,
      artwork,
      radius,
      corners: [alpha(0, 0), alpha(size - 1, 0), alpha(0, size - 1), alpha(size - 1, size - 1)],
      edges: [alpha(edge, 0), alpha(size - 1, edge), alpha(edge, size - 1), alpha(0, edge)],
    }
  }, { url, size })
}

function pngUrl(png: Buffer): string {
  return `data:image/png;base64,${png.toString('base64')}`
}

it('ships install metadata with the built web application', async () => {
  const index = await readFile(join(DIST_ROOT, 'index.html'), 'utf8')
  expect(index).toContain('<meta name="viewport" content="width=device-width, initial-scale=1" />')
  expect(index).toContain('<link rel="manifest" href="./manifest.webmanifest" />')
  expect(index).toContain('<link rel="apple-touch-icon" href="./apple-touch-icon.png" />')
  expect(index).toContain('<meta name="mobile-web-app-capable" content="yes" />')
  expect(index).toContain('<meta name="apple-mobile-web-app-title" content="AgileClaw" />')
  // No `theme-color` here: `ThemePresenter` owns the single metadata node and
  // follows the resolved in-application theme, which a static media query
  // cannot. The manifest's `theme_color` covers the surrounding chrome before
  // the presenter runs, and `settings-chrome.e2e.ts` pins the live contract.

  const manifest: unknown = JSON.parse(await readFile(join(DIST_ROOT, 'manifest.webmanifest'), 'utf8'))
  // No `id`: a browser resolves an explicit `id` against the start URL's origin,
  // so only an absent `id`, which defaults to the resolved `start_url`, gives
  // each mount its own identity. `public-mount.e2e.ts` reads the resolved form.
  expect(manifest).toEqual({
    name: 'AgileClaw',
    short_name: 'AgileClaw',
    start_url: './',
    scope: './',
    // `standalone` keeps the phone's status bar; `fullscreen` hides it and the
    // navigation bar, which strands a chat surface with no clock or battery.
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  })
})

it('decodes every generated and shipped icon with its intended corner treatment', async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage()
    const generated = (await renderAppIcons(await readFile(MASTER_SOURCE)))
      .filter(icon => APP_ICON_VARIANTS.some(variant => variant.file === icon.file))
    const manifest = JSON.parse(await readFile(join(DIST_ROOT, 'manifest.webmanifest'), 'utf8')) as {
      icons: readonly { src: string; sizes: string }[]
    }
    const declared = [...manifest.icons, { src: 'apple-touch-icon.png', sizes: '180x180' }]
    expect(generated.map(({ file }) => file))
      .toEqual(declared.map(icon => icon.src))
    for (const { file, png } of generated) {
      const variant = APP_ICON_VARIANTS.find(candidate => candidate.file === file)!
      const corner = variant.kind === 'rounded' ? 0 : 255
      const fresh = await pixels(page, pngUrl(png), variant.size)
      const shipped = await pixels(page, pngUrl(await readFile(join(DIST_ROOT, variant.file))), variant.size)
      for (const image of [fresh, shipped]) {
        expect([image.width, image.height], variant.file).toEqual([variant.size, variant.size])
        expect(image.corners, variant.file).toEqual(Array.from({ length: 4 }, () => corner))
        expect(image.edges, variant.file).toEqual([255, 255, 255, 255])
        expect(image.artwork, variant.file).toBeGreaterThan(0)
      }
      // The published icon carries the artwork the generator produces; two
      // pixels absorb rasterizer differences without accepting stale output.
      expect(Math.abs(fresh.radius - shipped.radius), variant.file).toBeLessThan(2)
    }
  } finally { await browser.close() }
})

it('keeps the shipped maskable artwork inside its opaque platform safe zone', async () => {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage()
    const size = APP_ICON_VARIANTS.find(variant => variant.kind === 'maskable')!.size
    const masked = await pixels(page, pngUrl(await readFile(join(DIST_ROOT, 'icon-maskable-512.png'))), size)
    const unmasked = await pixels(page, pngUrl(await readFile(join(DIST_ROOT, 'icon-512.png'))), size)
    expect(masked.radius).toBeLessThanOrEqual(MASKABLE_SAFE_RADIUS_RATIO * size)
    expect(masked.corners).toEqual([255, 255, 255, 255])
    // The maskable variant really is the scaled-down artwork on the sampled
    // ground, not a crop of the master.
    expect(masked.radius).toBeLessThan(unmasked.radius * 0.9)
    expect(MASTER_GROUND).toBe('#062018')
  } finally { await browser.close() }
})

it('ships the raster favicon pair the head links', async () => {
  const index = await readFile(join(DIST_ROOT, 'index.html'), 'utf8')
  for (const variant of FAVICON_VARIANTS) {
    expect(index).toContain(`<link rel="icon" type="image/png" sizes="${String(variant.size)}x${String(variant.size)}" href="./${variant.file}" />`)
    const shipped = await readFile(join(DIST_ROOT, variant.file))
    expect([shipped.readUInt32BE(16), shipped.readUInt32BE(20)]).toEqual([variant.size, variant.size])
  }
  // One badge covers both color schemes; no SVG favicon ships anymore.
  await expect(readFile(join(DIST_ROOT, 'favicon.svg'), 'utf8')).rejects.toThrow()
})
