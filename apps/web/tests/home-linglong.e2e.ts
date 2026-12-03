/** Keyless real-profile checks for the default official-home Linglong decoration and native input isolation. */
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { launchWebScaffold, watchConsole, type WebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'

const artifacts = fileURLToPath(new URL('../../../.artifacts/home-linglong/', import.meta.url))

describe('official home Linglong decoration in the default web profile', () => {
  let scaffold: WebScaffold
  let browser: Browser
  let page: Page
  let consoleState: ReturnType<typeof watchConsole>
  let captureDir: string

  beforeAll(async () => {
    await mkdir(artifacts, { recursive: true })
    captureDir = await mkdtemp(join(artifacts, 'run-'))
    scaffold = await launchWebScaffold({ firstUse: true })
    browser = await chromium.launch()
    page = await browser.newPage({ viewport: { width: 1440, height: 960 }, locale: ZH_BROWSER_LOCALE })
    consoleState = watchConsole(page)
    await page.goto(scaffold.authenticatedUrl)
    await page.locator('[data-home-linglong]').waitFor()
    await page.locator('[data-composer-input]').waitFor()
  }, 120_000)

  afterAll(async () => {
    try {
      await browser?.close()
    } finally {
      await scaffold?.close()
    }
  })

  it('floats the badge once per blank primary click and settles back to idle', async () => {
    const stage = page.locator('[data-home-linglong]')
    const surface = page.locator('[data-conversation-content]')
    const opacity = () => stage.evaluate(node => Number(getComputedStyle(node).opacity))
    expect(await stage.evaluate(node => getComputedStyle(node).pointerEvents)).toBe('none')
    expect(await stage.getAttribute('aria-hidden')).toBe('true')
    await expect.poll(opacity).toBe(0)
    await page.screenshot({ path: `${captureDir}/idle.png` })
    const box = (await surface.boundingBox())!
    const card = (await page.locator('[data-composer-card]').boundingBox())!
    // The home above the input card, read from the composited page: it changes only if the decoration shows through.
    const homeClip = { x: box.x, y: box.y, width: box.width, height: card.y - box.y }
    const idleHome = await page.screenshot({ clip: homeClip })
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.18)
    expect(await stage.getAttribute('data-playing')).toBe('')
    await expect.poll(opacity).toBeGreaterThan(0.1)
    expect((await page.screenshot({ clip: homeClip })).equals(idleHome)).toBe(false)
    await page.screenshot({ path: `${captureDir}/playing.png` })
    // A click during the motion is ignored.
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.18)
    expect(await stage.getAttribute('data-playing')).toBe('')
    await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBeNull()
    await expect.poll(opacity).toBe(0)
    // The next blank click after the motion starts another pass.
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.18)
    expect(await stage.getAttribute('data-playing')).toBe('')
    await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBeNull()
  })

  it('ignores clicks on native controls', async () => {
    const stage = page.locator('[data-home-linglong]')
    const input = page.locator('[data-composer-input]')
    await input.fill('保留这个试用草稿')
    await input.click()
    await page.waitForTimeout(300)
    expect(await stage.getAttribute('data-playing')).toBeNull()
    expect(await input.innerText()).toBe('保留这个试用草稿')
    await input.press('ControlOrMeta+A')
    await input.press('Backspace')
  })

  it('paints the decoration between the Conversation background and the home content', async () => {
    const order = await page.locator('[data-home-linglong]').evaluate((node) => {
      // The stage's negative z-index resolves in the nearest ancestor that establishes a stacking context. Walk up to
      // the document root and report the first one, which must be the home Conversation root that paints the background.
      const stacking = (element: Element): boolean => {
        const style = getComputedStyle(element)
        return style.isolation === 'isolate' || (style.zIndex !== 'auto' && style.position !== 'static')
          || style.transform !== 'none' || style.opacity !== '1' || style.filter !== 'none'
      }
      let context: Element | null = node.parentElement
      while (context !== null && context !== document.documentElement && !stacking(context)) context = context.parentElement
      if (context === null || context === document.documentElement) return { found: false }
      return {
        found: true,
        stageZIndex: getComputedStyle(node).zIndex,
        conversationPhase: context.getAttribute('data-phase'),
        isolation: getComputedStyle(context).isolation,
        paintsBackground: getComputedStyle(context).backgroundColor !== 'rgba(0, 0, 0, 0)',
      }
    })
    expect(order).toEqual({
      found: true, stageZIndex: '-1', conversationPhase: 'hero', isolation: 'isolate', paintsBackground: true,
    })
  })

  it('loads from the default composition without a separately enabled bundle', async () => {
    await page.reload()
    await page.locator('[data-home-linglong]').waitFor()
    const facts = await page.locator('[data-home-linglong]').evaluate(node => ({
      count: document.querySelectorAll('[data-home-linglong]').length,
      hiddenFromAssistiveTech: node.getAttribute('aria-hidden'),
      pointerEvents: getComputedStyle(node).pointerEvents,
      nativeComposer: document.querySelectorAll('[data-composer-seat]').length,
      scrollInChildrenOutlet: node.parentElement?.querySelector(
        ':scope > [data-slot-children="conversation.hero.frame"] > [data-conversation-scroll]',
      ) != null,
    }))
    expect(facts).toMatchInlineSnapshot(`
      {
        "count": 1,
        "hiddenFromAssistiveTech": "true",
        "nativeComposer": 1,
        "pointerEvents": "none",
        "scrollInChildrenOutlet": true,
      }
    `)
    expect(consoleState.pageErrors).toEqual([])
    expect(consoleState.warnings).toEqual([])
  })

  it('stays available in both themes and fits a narrow home', async () => {
    const settings = scaffold.ctx.get('settings')!
    const stage = page.locator('[data-home-linglong]')
    const clickHome = async () => {
      const box = (await page.locator('[data-conversation-content]').boundingBox())!
      await page.mouse.click(box.x + box.width * 0.78, box.y + box.height * 0.18)
    }
    await settings.update('ui-theme', { preference: 'light' })
    await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBeNull()
    await clickHome()
    await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBe('')
    await page.screenshot({ path: `${captureDir}/light.png` })
    await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBeNull()
    try {
      await settings.update('ui-theme', { preference: 'dark' })
      await expect.poll(() => page.locator('body').getAttribute('data-ds-dark-theme')).toBe('')
      await clickHome()
      await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBe('')
      await page.screenshot({ path: `${captureDir}/dark.png` })
      await expect.poll(() => stage.getAttribute('data-playing'), { timeout: 5_000 }).toBeNull()
      await page.setViewportSize({ width: 390, height: 844 })
      const box = (await stage.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(390)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    } finally {
      await page.setViewportSize({ width: 1440, height: 960 })
      await settings.update('ui-theme', { preference: 'light' })
    }
  })

  it('stays clear when the visitor asked for reduced motion', async () => {
    const stage = page.locator('[data-home-linglong]')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    try {
      const box = (await page.locator('[data-conversation-content]').boundingBox())!
      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.18)
      await page.waitForTimeout(300)
      expect(await stage.getAttribute('data-playing')).toBeNull()
      expect(await stage.evaluate(node => getComputedStyle(node).opacity)).toBe('0')
    } finally {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
  })
})
