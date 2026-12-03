/**
 * Capture the onboarding illustrations from the built product.
 *
 * Boots the built Web app against a throwaway `AGILECLAW_HOME` and a loopback
 * account double, then writes the eight `onboarding-*.webp` assets the desktop
 * introduction shows: the blank home and the Account settings page, each in
 * Chinese and English and in the light and dark palettes. Every capture is a
 * 2× screenshot of the real UI; the script never uses the caller's own
 * `~/.agileclaw`.
 *
 * The sidebar wordmark must resolve to the official AgileClaw mark, so build
 * with `pnpm run build:official` first. The account double supplies a neutral
 * demo profile and wallet; the app itself, its labels, and its layout are the
 * shipped ones.
 *
 * Run from `apps/web`: `pnpm --filter @agileclaw/dsh-web-frontend run capture:onboarding`.
 * @module capture-onboarding-artwork
 */

import { spawn, type ChildProcess } from 'node:child_process'
import { createServer, type Server } from 'node:http'
import { mkdtemp, rm, writeFile, access } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright'
import sharp from 'sharp'

/** Repository root, three levels above this script. */
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url))
/** Committed destination of every onboarding illustration. */
const ASSETS = join(REPO_ROOT, 'packages/client/ui-settings-account/src/client/assets')
/** Built entry the Web app is served from. */
const WEB_DIST = join(REPO_ROOT, 'apps/web/dist/index.html')
/** Built CLI launcher that boots the Web profile. */
const CLI = join(REPO_ROOT, 'apps/cli/lib/bin.js')
/** Screenshot target, the viewport the desktop introduction is designed around. */
const VIEWPORT = { width: 1440, height: 900 } as const
/** Device pixel ratio of every capture. */
const SCALE = 2
/** Longest accepted encoded file size in bytes. */
const MAX_BYTES = 300 * 1024

/** One illustration variant: which screen, which language, which palette. */
interface Variant {
  /** Screen the onboarding copy illustrates. */
  readonly kind: 'welcome' | 'recharge'
  /** Interface language. */
  readonly locale: 'en' | 'zh'
  /** Resolved palette. */
  readonly scheme: 'light' | 'dark'
  /** Committed file name. */
  readonly file: string
}

/** Localized labels the capture drives the UI with. */
const LABELS = {
  en: {
    browser: 'en-US',
    previewTitle: 'Preview Notice',
    continueLabel: 'Continue',
    loginTitle: 'Get started',
    close: 'Close',
    accountMenu: 'Account menu',
    signIn: 'Sign in',
    settings: 'Settings',
    account: 'Account',
  },
  zh: {
    browser: 'zh-CN',
    previewTitle: '预览版说明',
    continueLabel: '继续',
    loginTitle: '开始使用',
    close: '关闭',
    accountMenu: '账号菜单',
    signIn: '登录',
    settings: '设置',
    account: '账号与余额',
  },
} as const

/** All eight variants, welcome first so the signed-out home is captured before sign-in. */
const VARIANTS: readonly Variant[] = [
  { kind: 'welcome', locale: 'en', scheme: 'light', file: 'onboarding-welcome.webp' },
  { kind: 'welcome', locale: 'en', scheme: 'dark', file: 'onboarding-welcome-dark.webp' },
  { kind: 'welcome', locale: 'zh', scheme: 'light', file: 'onboarding-welcome-zh.webp' },
  { kind: 'welcome', locale: 'zh', scheme: 'dark', file: 'onboarding-welcome-zh-dark.webp' },
  { kind: 'recharge', locale: 'en', scheme: 'light', file: 'onboarding-recharge.webp' },
  { kind: 'recharge', locale: 'en', scheme: 'dark', file: 'onboarding-recharge-dark.webp' },
  { kind: 'recharge', locale: 'zh', scheme: 'light', file: 'onboarding-recharge-zh.webp' },
  { kind: 'recharge', locale: 'zh', scheme: 'dark', file: 'onboarding-recharge-zh-dark.webp' },
]

/** Demo contact the account double serves beside the profile name. */
const DEMO_CONTACT = 'studio@agileclaw.dev'
/** Demo identity the account double serves; the UI renders it as ordinary account data. */
const DEMO_PROFILE = { id: 'onboarding-capture', email: DEMO_CONTACT, id_profile: { name: 'AgileClaw Studio' } }
/** Demo wallet the account double serves. */
const DEMO_WALLETS = { normal_wallets: [{ currency: 'CNY', balance: '128.50' }], bonus_wallets: [{ currency: 'CNY', balance: '12.00' }] }

/** Loopback Platform double: browser authorization, code exchange, profile, and wallets. */
interface PlatformDouble {
  /** Origin the account provider is pointed at. */
  readonly origin: string
  /** Stop the listener. */
  close(): Promise<void>
}

const TOKEN = 'onboarding-capture-token'
const CODE = 'onboarding-capture-code'

/**
 * Start the loopback account double used only for the capture.
 * @returns the bound origin and its close handle.
 */
async function startPlatformDouble(): Promise<PlatformDouble> {
  let state = ''
  let redirectUri = ''
  let origin = ''
  const server: Server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    const reply = (payload: unknown): void => {
      response.writeHead(200, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ code: 0, data: { biz_code: 0, biz_data: payload } }))
    }
    if (url.pathname === '/dsh/authorize') {
      const callback = new URL(redirectUri)
      callback.searchParams.set('code', CODE)
      callback.searchParams.set('state', state)
      response.writeHead(302, { location: callback.href }).end()
      return
    }
    if (url.pathname === '/dsh/authorized') {
      response.writeHead(200, { 'content-type': 'text/html' }).end('<title>Authorized</title>')
      return
    }
    if (request.method === 'POST' && url.pathname.startsWith('/auth-api/v0/dsh/')) {
      let body = ''
      request.setEncoding('utf8')
      request.on('data', (chunk: string) => { body += chunk })
      request.on('end', () => {
        const payload = JSON.parse(body) as Record<string, string>
        if (url.pathname.endsWith('/auth_init')) {
          state = payload.state ?? ''
          redirectUri = payload.redirect_uri ?? ''
          reply({ authorize_url: `${origin}/dsh/authorize?authorize_id=capture`, authorize_id: 'capture', expires_in: 300 })
          return
        }
        if (url.pathname.endsWith('/auth_exchange') && payload.code === CODE) {
          reply({ token: TOKEN, authorized_url: `${origin}/dsh/authorized` })
          return
        }
        response.writeHead(404).end()
      })
      return
    }
    if (request.headers['x-dsh-auth-token'] !== TOKEN) {
      response.writeHead(401).end()
      return
    }
    if (url.pathname === '/auth-api/v0/users/current') { reply(DEMO_PROFILE); return }
    if (url.pathname === '/api/v0/users/get_user_summary') { reply(DEMO_WALLETS); return }
    if (url.pathname === '/api/v0/users/notifications/list') { reply({ next_poll_after: 600, notifications: [] }); return }
    response.writeHead(404).end()
  })
  await new Promise<void>((resolve) => { server.listen(0, '127.0.0.1', resolve) })
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('capture: the account double did not bind a port')
  origin = `http://localhost:${String(address.port)}`
  return {
    origin,
    close: () => new Promise<void>((resolve) => {
      server.close(() => { resolve() })
      server.closeAllConnections()
    }),
  }
}

/**
 * Stop the Web app and wait for its disposal, escalating when the graceful signal does not land.
 * @param child - spawned Web profile process.
 */
async function stopApp(child: ChildProcess): Promise<void> {
  const exited = new Promise<void>((resolve) => { child.once('exit', () => { resolve() }) })
  if (child.exitCode !== null || child.signalCode !== null) return
  child.kill()
  const graceful = await Promise.race([
    exited.then(() => true),
    new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => { resolve(false) }, 10_000)
      timer.unref()
    }),
  ])
  if (graceful) return
  child.kill('SIGKILL')
  await exited
}

/**
 * Boot the built Web profile with an isolated home and the account double's overlay.
 * @param overlay - patch overlay pointing the account provider at the double.
 * @param home - throwaway `AGILECLAW_HOME`.
 * @returns the child process and the tokenized URL it printed.
 */
async function launchApp(overlay: string, home: string): Promise<{ child: ChildProcess; url: string }> {
  const child = spawn(process.execPath, [CLI, '--profile', 'web', '--patch', overlay, '--no-open', '--port', '0'], {
    cwd: REPO_ROOT,
    env: { ...process.env, AGILECLAW_HOME: home },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const url = await new Promise<string>((resolve, reject) => {
    let output = ''
    let errors = ''
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      void stopApp(child).then(
        () => { reject(new Error(`capture: the Web app did not print a URL in 60s\n${output}\n${errors}`)) },
        (error: unknown) => { reject(error) },
      )
    }, 60_000)
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk: string) => {
      output += chunk
      const match = /http:\/\/127\.0\.0\.1:\d+\/\?token=\S+/u.exec(output)
      if (match !== null && !settled) { settled = true; clearTimeout(timer); resolve(match[0]) }
    })
    child.stderr.on('data', (chunk: string) => { errors += chunk })
    child.on('exit', (code) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      reject(new Error(`capture: the Web app exited with ${String(code)}\n${output}\n${errors}`))
    })
  })
  return { child, url }
}

/**
 * Dismiss the one-time preview notice and the automatic sign-in prompt so the screenshot shows the product surface.
 * @param page - loaded application page.
 * @param locale - interface language whose labels the dialogs carry.
 */
async function dismissFirstRun(page: Page, locale: Variant['locale']): Promise<void> {
  const labels = LABELS[locale]
  // Both dialogs mount after the first session-list pull, so wait briefly for either.
  await page.waitForTimeout(2_000)
  const preview = page.getByRole('dialog', { name: labels.previewTitle, exact: true })
  if (await preview.isVisible().catch(() => false)) {
    await preview.getByRole('button', { name: labels.continueLabel, exact: true }).click()
    await preview.waitFor({ state: 'detached' })
    await page.waitForTimeout(800)
  }
  const signIn = page.getByRole('dialog', { name: labels.loginTitle, exact: true })
  // Signed-in homes and later captures show no automatic prompt.
  const prompt = await signIn.waitFor({ state: 'visible', timeout: 3_000 }).then(() => true, () => false)
  if (prompt) {
    await signIn.getByRole('button', { name: labels.close, exact: true }).click()
    await signIn.waitFor({ state: 'detached' })
  }
  await page.locator('[data-composer-input]').waitFor()
}

/**
 * Fail when any illustration would carry retired branding.
 * @param page - loaded application page.
 */
async function assertRetiredBrandingAbsent(page: Page): Promise<void> {
  const text = await page.locator('body').innerText()
  const retired = /\bdeepseek\b|\bdsh\b|whale|鲸鱼/iu.exec(text)
  if (retired !== null) throw new Error(`capture: the page shows retired branding ${JSON.stringify(retired[0])}`)
}

/**
 * Assert the sidebar renders the official wordmark rather than the local-build fallback.
 * @param page - loaded application page.
 */
async function assertOfficialBrand(page: Page): Promise<void> {
  const official = await page.locator('svg[viewBox="28 0 116 24"]').count()
  if (official === 0) throw new Error('capture: the sidebar shows the local-build fallback; run `pnpm run build:official` first')
}

/**
 * Sign the shared Host account in through the account double.
 * @param page - loaded application page.
 * @param context - browser context that owns the authorization tab.
 * @param locale - interface language whose menu labels apply.
 */
async function signInThroughAccountMenu(page: Page, context: BrowserContext, locale: Variant['locale']): Promise<void> {
  const labels = LABELS[locale]
  const menu = page.getByRole('button', { name: labels.accountMenu, exact: true })
  await menu.click()
  const authorization = context.waitForEvent('page')
  await page.getByRole('menuitem', { name: labels.signIn, exact: true }).click()
  const tab = await authorization
  await tab.waitForURL(url => url.pathname === '/dsh/authorized', { timeout: 30_000 })
  await tab.close()
  await page.waitForTimeout(1_500)
}

/**
 * Open Settings and select the Account section.
 * @param page - loaded application page.
 * @param locale - interface language whose labels apply.
 */
async function openAccountSettings(page: Page, locale: Variant['locale']): Promise<void> {
  const labels = LABELS[locale]
  const menu = page.getByRole('button', { name: labels.accountMenu, exact: true })
  await menu.click()
  await page.getByRole('menuitem', { name: labels.settings, exact: true }).click()
  const dialog = page.getByRole('dialog', { name: labels.settings, exact: true })
  await dialog.waitFor()
  await dialog.getByRole('button', { name: labels.account, exact: true }).click()
  await dialog.getByRole('region', { name: labels.account, exact: true }).waitFor()
  await page.waitForTimeout(1_000)
}

/**
 * Wait until a probe answers true.
 * @param probe - question to re-ask.
 * @param timeoutMs - longest wait in milliseconds.
 */
async function waitFor(probe: () => Promise<boolean>, timeoutMs = 20_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await probe()) return
    await new Promise((resolve) => { setTimeout(resolve, 100) })
  }
  throw new Error('capture: the page did not reach the expected state')
}

/**
 * Capture one 2× PNG screenshot of the requested surface.
 * @param browser - running browser.
 * @param url - tokenized application URL.
 * @param variant - screen, language, and palette to capture.
 * @param signIn - whether this capture must drive the account sign-in itself.
 * @returns the PNG bytes.
 */
async function capture(browser: Browser, url: string, variant: Variant, signIn: boolean): Promise<Buffer> {
  const labels = LABELS[variant.locale]
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: SCALE,
    locale: labels.browser,
    colorScheme: variant.scheme,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (error: Error) => { errors.push(error.message) })
    await page.goto(url, { waitUntil: 'load' })
    await dismissFirstRun(page, variant.locale)
    await page.evaluate(async () => { await document.fonts.ready })
    const dark = await page.locator('body').getAttribute('data-ds-dark-theme')
    if ((dark !== null) !== (variant.scheme === 'dark')) {
      throw new Error(`capture: ${variant.file} expected the ${variant.scheme} palette`)
    }
    await assertOfficialBrand(page)
    if (variant.kind === 'welcome') {
      await assertRetiredBrandingAbsent(page)
      if (errors.length > 0) throw new Error(`capture: ${variant.file} reported page errors: ${errors.join('; ')}`)
      await page.waitForTimeout(400)
      return await page.screenshot({ type: 'png' })
    }
    if (signIn) {
      await signInThroughAccountMenu(page, context, variant.locale)
      await waitFor(async () => (await page.getByRole('button', { name: labels.accountMenu, exact: true }).textContent())
        ?.includes(DEMO_PROFILE.id_profile.name) ?? false)
    }
    await openAccountSettings(page, variant.locale)
    const account = page.getByRole('region', { name: labels.account, exact: true })
    await waitFor(async () => (await account.innerText()).includes(DEMO_PROFILE.id_profile.name))
    await waitFor(async () => (await account.innerText()).includes('128.50'))
    await assertRetiredBrandingAbsent(page)
    if (errors.length > 0) throw new Error(`capture: ${variant.file} reported page errors: ${errors.join('; ')}`)
    return await page.screenshot({ type: 'png' })
  } finally {
    await context.close()
  }
}

/**
 * Encode one screenshot as WebP under the size ceiling.
 * @param png - captured PNG bytes.
 * @param file - committed file name.
 */
async function writeIllustration(png: Buffer, file: string): Promise<void> {
  let quality = 88
  for (;;) {
    const encoded = await sharp(png).webp({ quality, effort: 6 }).toBuffer()
    if (encoded.byteLength <= MAX_BYTES || quality <= 60) {
      if (encoded.byteLength > MAX_BYTES) throw new Error(`capture: ${file} is ${String(encoded.byteLength)} bytes at quality ${String(quality)}`)
      await writeFile(join(ASSETS, file), encoded)
      console.info(`capture: wrote ${file} (${String(Math.round(encoded.byteLength / 1024))} KB)`)
      return
    }
    quality -= 4
  }
}

/**
 * Run the whole capture.
 * @returns after all eight files are written.
 */
async function main(): Promise<void> {
  for (const required of [WEB_DIST, CLI]) {
    try {
      await access(required)
    } catch {
      throw new Error(`capture: ${required} is missing; run \`pnpm run build:official\` first`)
    }
  }
  const platform = await startPlatformDouble()
  const root = await mkdtemp(join(tmpdir(), 'agileclaw-onboarding-'))
  const home = join(root, 'home')
  const overlay = join(root, 'account-double.overlay.yml')
  await writeFile(overlay, [
    '- id: deepseek-account',
    '  config:',
    `    platformOrigin: "${platform.origin}"`,
    `    harnessOrigin: "${platform.origin}"`,
    '    allowLoopbackHttp: true',
    '',
  ].join('\n'))
  let child: ChildProcess | undefined
  let browser: Browser | undefined
  try {
    const app = await launchApp(overlay, home)
    child = app.child
    browser = await chromium.launch()
    // Welcome first: the shared Host account is still signed out, so the home stays the ordinary blank home.
    for (const variant of VARIANTS.filter(entry => entry.kind === 'welcome')) {
      await writeIllustration(await capture(browser, app.url, variant, false), variant.file)
    }
    // The first recharge capture signs the shared Host account in; later ones reuse it.
    let firstRecharge = true
    for (const variant of VARIANTS.filter(entry => entry.kind === 'recharge')) {
      await writeIllustration(await capture(browser, app.url, variant, firstRecharge), variant.file)
      firstRecharge = false
    }
  } finally {
    await browser?.close()
    if (child !== undefined) await stopApp(child)
    await platform.close()
    await rm(root, { recursive: true, force: true })
  }
}

await main()
