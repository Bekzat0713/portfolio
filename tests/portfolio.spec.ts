import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

const slug = [
  'kazyouthdiplomacy',
  'virtual-eyewear-try-on',
  'kaspisteklo',
  'furne-kl',
  'gbn',
  'primeglass',
  'novatech-nexus',
  'pair-global',
]
test('hero composition at all target widths', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/?capture=1')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.intro')).toBeHidden()
  for (const [width, height] of [
    [320, 710],
    [375, 812],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height })
    const stats = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      const first = box('h1 span'),
        last = box('h1 span:last-child'),
        portrait = box('.portrait'),
        feature = box('.featured')
      return {
        width: document.documentElement.scrollWidth,
        right: last.right,
        left: last.left,
        diff: Math.abs(last.width / first.width - 1),
        gap: portrait.top - last.bottom,
        space: feature.left - last.right,
      }
    })
    expect(stats.width).toBe(width)
    expect(stats.left).toBeGreaterThan(0)
    expect(stats.right).toBeLessThan(width)
    expect(stats.diff).toBeLessThan(0.03)
    if (width < 761) expect(stats.gap).toBeGreaterThan(0)
    if (width > 1000) expect(stats.space).toBeGreaterThan(0)
  }
  expect(errors).toEqual([])
})

test('project cards use the full set of studio covers within the image budget', async ({
  page,
  request,
}) => {
  const sharp = (await import('sharp')).default
  await page.goto('/?capture=1#work')
  const covers = page.locator('.works .cover')
  await expect(covers).toHaveCount(slug.length)
  await expect(covers.locator('span')).toHaveCount(0)
  for (const [index, project] of slug.entries()) {
    const folder = project === 'novatech-nexus' ? 'novatech' : project
    const path = `/images/projects/${folder}/main.webp`
    await expect(covers.nth(index).locator('img')).toHaveAttribute('src', path)
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    const file = await response.body()
    expect(file.length, path).toBeLessThanOrEqual(250000)
    expect(await sharp(file).metadata(), path).toMatchObject({
      width: 1600,
      height: 1000,
      format: 'webp',
    })
  }
})

test('carousel, case navigation and project filters', async ({ page }) => {
  await page.goto('/?capture=1')
  const link = page.locator('.project-link')
  const next = page.getByRole('button', { name: 'Next project' })
  await expect(link).toHaveAttribute('href', '/work/kazyouthdiplomacy')
  await next.click()
  await expect(link).toHaveAttribute('href', '/work/kaspisteklo')
  await next.press('ArrowRight')
  await expect(link).toHaveAttribute('href', '/work/furne-kl')
  await next.press('ArrowLeft')
  await page.getByRole('button', { name: 'Previous project' }).click()
  await link.click()
  await expect(page).toHaveURL(/work\/kazyouthdiplomacy/)
  await expect(page.locator('video')).toHaveCount(0)
  await page.locator('.next-work').click()
  await expect(page).toHaveURL(/virtual-eyewear-try-on/)
  await page.goto('/?capture=1#work')
  await page.getByRole('button', { name: 'Academic' }).click()
  await expect(page.locator('.work-link')).toHaveCount(1)
  await expect(page.locator('.work-link')).toContainText('NovaTech')
  await page.getByRole('button', { name: 'Client work' }).click()
  await expect(page.locator('.work-link h3')).toHaveText([/KaspiSteklo/, /furne\.kl/, /PrimeGlass/])
  await expect(page.locator('.work-link p')).toHaveText(Array(3).fill(/Client project/))
  await page.getByRole('link', { name: /furne\.kl.*Client project/ }).click()
  await expect(page).toHaveURL(/\/work\/furne-kl$/)
  await expect(page.locator('.case-head .label')).toContainText('Client project')
  await page.goto('/?capture=1#work')
  await page.getByRole('button', { name: 'All' }).click()
  await expect(page.locator('.work-link')).toHaveCount(8)
})

test('skill ticker moves, follows open categories and can be paused', async ({ page }) => {
  await page.goto('/?capture=1')
  const ticker = page.locator('.ticker')
  const python = ticker.getByText('Python', { exact: true }).first()
  await expect(python).toHaveAttribute('data-active', 'false')
  await page.locator('summary', { hasText: 'Data and analytics' }).click()
  await expect(python).toHaveAttribute('data-active', 'true')
  const track = ticker.locator('.ticker-track').first()
  const position = () => track.evaluate((el) => getComputedStyle(el).transform)
  const before = await position()
  await expect.poll(position).not.toBe(before)
  await ticker.getByRole('button', { name: 'Pause skills' }).click()
  await expect(track).toHaveCSS('animation-play-state', 'paused')
  await expect(ticker.getByRole('button', { name: 'Play skills' })).toBeVisible()
})
test('mobile menu, swipe, timeline and toolkit', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.intro')).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation')).toBeHidden()
  const link = page.locator('.project-link')
  await link.evaluate((el) => {
    const touch = (clientX: number) =>
      new Touch({ identifier: 1, target: el, clientX, clientY: 180 })
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(240)] }))
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, changedTouches: [touch(60)] }))
  })
  await expect(link).toHaveAttribute('href', '/work/kaspisteklo')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.locator('#about')).toBeInViewport()
  await page.getByRole('link', { name: /Jump to Malaysia/ }).click()
  await expect(page.locator('#chapter-02')).toBeInViewport()
  await expect(
    page.locator('#chapter-03').getByRole('link', { name: 'Read the case study' }),
  ).toHaveAttribute('href', '/work/kazyouthdiplomacy')
  await page.locator('summary').last().click()
  await expect(page.locator('.toolkit').getByText('Motion Design', { exact: true })).toBeVisible()
  const ticker = page.locator('.ticker')
  await expect(ticker.getByText('Motion Design', { exact: true }).first()).toHaveAttribute(
    'data-active',
    'true',
  )
  await expect(ticker.locator('.ticker-track').first()).toHaveCSS('animation-name', 'none')
  await page.getByText('Let’s connect').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.card-face canvas')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.locator('.connect')).toBeFocused()
  await expect(page.locator('#contact a[href^="mailto:"]').first()).toBeVisible()
  await expect(page.locator('#contact a[download]')).toHaveAttribute('href', '/documents/cv.pdf')
})

test('intro can be skipped and only plays once, live ribbon renders', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.intro')).toBeVisible()
  await page.getByRole('button', { name: /skip intro/i }).click({ force: true })
  await expect(page.locator('.intro')).toBeHidden()
  await page.reload()
  await expect(page.locator('.intro')).toBeHidden()
  await expect(page.locator('.hero .ribbon canvas[data-painted]')).toBeVisible()
  await page.mouse.move(865, 480)
  await expect
    .poll(() => page.locator('.hero').evaluate((el) => el.style.getPropertyValue('--x')))
    .not.toBe('')
})

test('Type Echo creates a custom 1200 by 1500 PNG', async ({ page }) => {
  await page.goto('/lab')
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
  await page.locator('#word').fill('BEKZAT')
  await page.getByRole('button', { name: 'Lime' }).click()
  await page.locator('#bend').press('Home')
  await expect(page.locator('output')).toHaveText('0%')
  await expect(page.locator('.poster canvas')).toHaveAttribute('aria-label', /BEKZAT · Lime/)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save poster as PNG' }).click()
  const image = await download
  expect(image.suggestedFilename()).toBe('BM-Type-Echo.png')
  const sharp = (await import('sharp')).default
  const file = await image.path()
  expect(await sharp(file).metadata()).toMatchObject({ width: 1200, height: 1500, format: 'png' })
  const pixel = await sharp(file).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer()
  expect([...pixel.subarray(0, 3)]).toEqual([205, 255, 66])
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.locator('#word')).toHaveValue('BEYOND')
  await expect(page.locator('output')).toHaveText('66%')
})

test('inspect a frozen strip and export the exact frame without guides', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?capture=1#lab')
  await page.getByRole('link', { name: 'Type Echo', exact: true }).click()
  await expect(page).toHaveURL(/lab#echo/)
  await page.getByRole('button', { name: 'Inspect motion' }).click()
  const canvas = page.locator('.poster canvas')
  const pixels = () => canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL())
  await expect(page.locator('.strip-guides')).toBeVisible()
  // Entering through Type Echo starts playback before the inspector freezes it.
  await page.locator('#phase').press('Home')
  await expect(page.locator('#phase')).toHaveValue('0')
  const save = page.getByRole('button', { name: 'Save poster as PNG' })
  await expect(save).toBeEnabled()
  const initial = await pixels()
  await page.locator('#strip-x').press('Home')
  await expect(page.locator('.strip-values dd')).toHaveText(['21.4 px', '1.132×'])
  expect((await pixels()) === initial).toBe(true)
  await page.locator('#phase').press('ArrowRight')
  await expect.poll(async () => (await pixels()) === initial).toBe(false)
  await page.locator('#bend').press('Home')
  await expect(page.locator('.strip-values dd')).toHaveText(['0.0 px', '1.000×'])
  await page.getByText('View TypeScript').click()
  await expect(page.locator('.inspector code')).toContainText('export function strip')
  await page.setViewportSize({ width: 320, height: 710 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const download = page.waitForEvent('download')
  await save.click()
  const png = await readFile(await (await download).path())
  await page.getByRole('button', { name: 'Edit poster' }).click()
  await expect(page.locator('.strip-guides')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  expect(png.toString('base64') === (await pixels()).split(',')[1]).toBe(true)
})

test('reduced motion holds the ribbon and poster still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const canvas = page.locator('.ribbon canvas[data-painted]')
  await expect(canvas).toBeVisible()
  const snapshot = () => canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL())
  const before = await snapshot()
  await page.waitForTimeout(350)
  expect((await snapshot()) === before).toBe(true)
  await page.getByRole('link', { name: 'Type Echo', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible()
})

test('public routes, metadata, assets and unpublished routes', async ({ page, request }) => {
  for (const path of [...slug.map((s) => '/work/' + s), '/lab', '/field-notes/codex-meetup-2026']) {
    await page.setViewportSize({ width: 320, height: 710 })
    expect((await page.goto(path))?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /preview.png/,
    )
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  for (const path of ['/preview.png', '/robots.txt', '/sitemap.xml', '/documents/cv.pdf'])
    expect((await request.get(path)).status()).toBe(200)
  for (const path of ['/work/ai-agent', '/field-notes/unpublished'])
    expect((await request.get(path)).status()).toBe(404)
})

test('WCAG A and AA automated checks', async ({ page }) => {
  test.setTimeout(120000)
  for (const path of [
    '/?capture=1',
    '/work/gbn',
    '/lab?capture=1',
    '/lab?inspect=1',
    '/field-notes/codex-meetup-2026',
  ]) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect
      .soft(
        results.violations.map((v) => [
          path,
          v.id,
          v.nodes.map((n) => [n.target, n.failureSummary]),
        ]),
      )
      .toEqual([])
  }
})

test('initial resource budget and static fallback', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  )
  await page.goto('/#top')
  await page.waitForTimeout(1500)
  await expect(page.locator('.hero .ribbon svg')).toBeVisible()
  await expect(page.locator('.hero canvas[data-painted]')).toHaveCount(0)
  const bytes = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .reduce((n, r) => n + (r as PerformanceResourceTiming).encodedBodySize, 0),
  )
  console.log('Initial encoded subresources:', bytes, 'bytes')
  expect(bytes).toBeLessThan(2500000)
})

test('save the contact and scan the exported meeting poster from either entry point', async ({
  page,
}) => {
  const sharp = (await import('sharp')).default
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?capture=1')
  await page.locator('.connect').click()
  const dialog = page.getByRole('dialog')
  const file = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Save contact' }).click()
  const card = await readFile(await (await file).path(), 'utf8')
  expect(card).toContain('FN:Bekzat Muftakhiden')
  expect(card).toContain('EMAIL;TYPE=INTERNET:bmuftahiden@gmail.com')
  expect(card).not.toMatch(/localhost|127\.0\.0\.1/)
  const screen = await sharp(await dialog.locator('canvas').screenshot())
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  // A screenshot rounds fractional origins outwards to whole device pixels.
  const bounds = await dialog.locator('canvas').boundingBox()
  expect(bounds!.width).toBeCloseTo(bounds!.height, 1)
  const payload = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL('/', process.env.NEXT_PUBLIC_SITE_URL).href
    : card
  expect(
    jsQR(new Uint8ClampedArray(screen.data), screen.info.width, screen.info.height)?.data,
  ).toBe(payload)
  await dialog.getByText('Make a meeting poster').click()
  for (const guest of ['Aida', 'Илья']) {
    await expect(dialog.getByLabel('Your name')).toHaveValue('')
    await dialog.getByLabel('Your name').fill(guest)
    await dialog.getByLabel('What did we talk about?').fill('Creative coding in Kuala Lumpur')
    const picture = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Save poster as PNG' }).click()
    const { data, info } = await sharp(await (await picture).path())
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    expect(info).toMatchObject({ width: 1200, height: 1500 })
    expect(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data).toBe(payload)
    await dialog.getByRole('button', { name: 'Close card' }).click()
    await expect(dialog).toBeHidden()
    if (guest === 'Aida') await page.locator('.print-open').click()
  }
})

test('small screen poster passes a PNG to the share sheet only on request', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 710 })
  // Intercept the native API. No file leaves the test browser.
  await page.addInitScript(() => {
    Object.defineProperties(navigator, {
      canShare: { value: () => true },
      share: {
        value: async ({ files }: ShareData) => {
          const poster = files?.[0]
          document.body.dataset.share = poster?.type + '/' + poster?.name
        },
      },
    })
  })
  await page.goto('/?capture=1')
  await page.locator('.print-open').click()
  const modal = page.getByRole('dialog')
  const share = modal.getByRole('button', { name: 'Share poster' })
  await expect(share).toBeEnabled()
  expect(await modal.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await expect(page.locator('body')).not.toHaveAttribute('data-share')
  await share.click()
  await expect(page.locator('body')).toHaveAttribute(
    'data-share',
    'image/png/Beyond-the-Code-Bekzat.png',
  )
  await modal.getByText('Contact card').click()
  await expect(modal.locator('.card-face')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
})
