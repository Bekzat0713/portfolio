import { test, expect, type Page } from '@playwright/test'
import sharp from 'sharp'

const profile = 'public/images/profile/portrait-original.jpeg'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const phase = (page: Page, name: string) =>
  expect(page.locator('#lab')).toHaveAttribute('data-phase', name, { timeout: 20000 })

function network(page: Page) {
  const violations: string[] = [],
    models: string[] = []
  page.context().on('request', (r) => {
    const url = new URL(r.url())
    if (url.protocol === 'blob:' || url.protocol === 'data:') return
    if (
      (url.origin !== new URL(page.url()).origin && page.url() !== 'about:blank') ||
      r.method() !== 'GET' ||
      r.postData() ||
      url.search.length > 160
    )
      violations.push(r.method() + ' ' + url.pathname)
    if (url.pathname.startsWith('/vision/')) models.push(url.pathname)
  })
  page.on('websocket', () => violations.push('websocket'))
  return { violations, models }
}
async function mockCamera(page: Page) {
  await page.addInitScript(() => {
    let opened = 0
    navigator.mediaDevices.getUserMedia = async () => {
      const image = new Image()
      image.src = '/images/profile/portrait-original.jpeg'
      await image.decode()
      const canvas = Object.assign(document.createElement('canvas'), { width: 480, height: 600 })
      const ctx = canvas.getContext('2d')!
      const stream = canvas.captureStream(30)
      const track = stream.getVideoTracks()[0]
      document.body.dataset.opened = String(++opened)
      const draw = (t: number) => {
        document.body.dataset.track = track.readyState
        if (track.readyState === 'ended') return
        ctx.drawImage(image, 245 + Math.sin(t / 300) * 8, 118, 280, 350, 0, 0, 480, 600)
        requestAnimationFrame(draw)
      }
      draw(0)
      return stream
    }
  })
}
test('camera is opt-in, counts down, stops before flight and does not transmit frames', async ({
  page,
}) => {
  const { violations, models } = network(page)
  await mockCamera(page)
  await page.goto('/?capture=1#lab')
  await expect(page.locator('.code-peek')).toBeInViewport()
  expect(models).toEqual([])
  await expect(page.locator('body')).not.toHaveAttribute('data-opened')
  await button(page, 'Now you').press('Enter')
  await phase(page, 'mirror')
  await expect(page.locator('body')).toHaveAttribute('data-track', 'live')
  await button(page, 'Take the shot').press('Space')
  for (const n of [3, 2, 1]) await expect(page.locator('.code-count')).toHaveText(String(n))
  await phase(page, 'flight')
  await expect(page.locator('body')).toHaveAttribute('data-track', 'ended')
  await expect(page.locator('.code-warning')).toHaveCount(0)
  await phase(page, 'reading')
  await expect(page.locator('#lab [role=status]')).toContainText('// Nice to meet you. — Bekzat')
  await expect(page.locator('.code-credit')).toHaveAttribute('href', '/work/virtual-eyewear-try-on')
  await expect(page.locator('.code-credit')).toContainText('src/lib/glassesGeometry.ts')
  await phase(page, 'done')
  await button(page, 'Look closer').click()
  await button(page, 'Skip flight').click()
  await phase(page, 'done')
  await expect(page.locator('body')).toHaveAttribute('data-opened', '1')
  expect(models).toContain('/vision/face_landmarker.task')
  expect(models).toContain('/vision/selfie_segmenter.tflite')
  expect(violations).toEqual([])
})

test('Escape, pagehide and a hidden tab release a live video track', async ({ page }) => {
  await mockCamera(page)
  await page.goto('/lab')
  for (const reason of ['escape', 'pagehide', 'hidden']) {
    await button(page, 'Now you').click()
    await phase(page, 'mirror')
    await expect(page.locator('body')).toHaveAttribute('data-track', 'live')
    if (reason === 'escape') await page.keyboard.press('Escape')
    else if (reason === 'pagehide')
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
    else
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true })
        document.dispatchEvent(new Event('visibilitychange'))
      })
    await phase(page, 'idle')
    await expect(page.locator('body')).toHaveAttribute('data-track', 'ended')
    await expect(page.locator('.code-pixels canvas')).toHaveCount(0)
  }
})

test('denied camera offers a private photo upload, detailed PNG and retry', async ({ page }) => {
  const { violations } = network(page)
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('Denied', 'NotAllowedError')
    }
  })
  await page.goto('/lab')
  await button(page, 'Now you').click()
  await expect(page.locator('.code-warning')).toContainText('Camera unavailable')
  const chooser = page.waitForEvent('filechooser')
  await button(page, 'Upload a photo').click()
  await (await chooser).setFiles(profile)
  await phase(page, 'flight')
  await expect(page.locator('.code-warning')).toHaveCount(0)
  await button(page, 'Skip flight').click()
  const pending = page.waitForEvent('download')
  await button(page, 'Save portrait').click()
  const png = await pending
  expect(png.suggestedFilename()).toBe('BM-Code-Portrait.png')
  const image = sharp(await png.path())
  expect(await image.metadata()).toMatchObject({ width: 1600, height: 2000, format: 'png' })
  const stats = await image.stats()
  expect(stats.channels[2].stdev).toBeGreaterThan(30)
  await button(page, 'Try again').click()
  await phase(page, 'idle')
  expect(violations).toEqual([])
})

test('reduced motion uses a short dissolve and shares only on explicit request', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() =>
    Object.defineProperties(navigator, {
      canShare: { value: () => true },
      share: {
        value: async (data: ShareData) => {
          document.body.dataset.shared = data.files?.[0].name
        },
      },
    }),
  )
  await page.goto('/lab')
  await expect(page.locator('.code-image img')).toHaveCSS('animation-name', 'none')
  await button(page, 'Look closer').click()
  await phase(page, 'reading')
  await phase(page, 'done')
  await button(page, 'Look closer').click()
  await expect(page.locator('.code-credit')).toBeVisible({ timeout: 1900 })
  await button(page, 'Skip flight').click()
  await expect(page.locator('body')).not.toHaveAttribute('data-shared')
  await button(page, 'Save portrait').click()
  await expect(page.locator('body')).toHaveAttribute('data-shared', 'BM-Code-Portrait.png')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('Canvas fallback works without WebGL and no face keeps a center view available', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/lab')
  const buffer = await sharp({
    create: { width: 1000, height: 600, channels: 3, background: '#adbefe' },
  })
    .png()
    .toBuffer()
  await page
    .locator('#lab input[type=file]')
    .setInputFiles({ name: 'flat.png', mimeType: 'image/png', buffer })
  await expect(page.locator('.code-warning')).toContainText('No face found', { timeout: 20000 })
  await phase(page, 'reading')
  await expect(page.locator('.code-static')).toContainText('Math.hypot')
  await button(page, 'Skip flight').click()
  await phase(page, 'done')
  expect(
    await page
      .locator('.code-pixels canvas')
      .evaluate((c: HTMLCanvasElement) => !!c.getContext('2d')),
  ).toBe(true)
})
