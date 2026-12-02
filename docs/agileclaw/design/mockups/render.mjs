#!/usr/bin/env node
/**
 * Render the three theme mockups to 1440x900 PNGs in light and dark.
 *
 * Usage: export PLAYWRIGHT_SKIP_BROWSER_GC=1; node render.mjs
 * Playwright is not a direct workspace dependency, so resolve the copy in the
 * pnpm store instead of importing the bare specifier.
 */
import { readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const store = resolve(here, '../../../..', 'node_modules/.pnpm')
const playlist = readdirSync(store).filter(name => /^playwright@\d+\.\d+\.\d+$/.test(name)).sort()
if (playlist.length === 0) throw new Error(`playwright not found in ${store}`)
const entry = join(store, playlist.at(-1), 'node_modules/playwright/index.mjs')
const { chromium } = await import(pathToFileURL(entry).href)

const themes = [
  ['theme-a-deepseek', 'theme-a'],
  ['theme-b-codex', 'theme-b'],
  ['theme-c-linglong', 'theme-c'],
]
const modes = ['light', 'dark']

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
for (const [file, slug] of themes) {
  for (const mode of modes) {
    await page.goto(pathToFileURL(join(here, `${file}.html`)).href, { waitUntil: 'load' })
    await page.evaluate(value => { document.documentElement.dataset.mode = value }, mode)
    await page.evaluate(() => document.fonts.ready)
    const out = join(here, `${slug}-${mode}.png`)
    await page.screenshot({ path: out })
    const kb = Math.round(statSync(out).size / 1024)
    console.log(`${slug}-${mode}.png ${kb} KB`)
  }
}
await browser.close()
