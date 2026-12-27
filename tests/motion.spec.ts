import { stat } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const loops = ['kazyouthdiplomacy', 'kaspisteklo', 'furne-kl', 'gbn']
const card = (page: Page, slug: string) => page.locator(`.work-link[href="/work/${slug}"]`)

function trackMedia(page: Page) {
  const fetched = new Set<string>()
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (request.resourceType() === 'media' || path.endsWith('.webm')) fetched.add(path)
  })
  return fetched
}

test('only a hovered work card requests its silent loop', async ({ page }) => {
  const fetched = trackMedia(page)
  await page.goto('/?capture=1')
  await page.locator('.project-link').hover()
  await page.locator('.project-link').focus()
  await page.mouse.move(1, 1)
  await page.locator('.works').scrollIntoViewIfNeeded()
  await card(page, 'virtual-eyewear-try-on').hover()
  await expect(page.locator('video')).toHaveCount(0)
  expect(fetched.size).toBe(0)

  for (const slug of loops) {
    const link = card(page, slug)
    const path = `/videos/${slug}/preview.webm`
    expect((await stat('public' + path)).size).toBeLessThanOrEqual(1_500_000)
    expect(fetched.has(path)).toBe(false)
    await link.hover()
    const clip = link.locator('video')
    await expect(clip).toHaveCSS('opacity', '1')
    await expect(clip).toHaveAttribute('src', path)
    await expect(clip).toHaveAttribute('poster', `/images/projects/${slug}/main.webp`)
    await expect
      .poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0)
    const duration = await clip.evaluate((v: HTMLVideoElement) => v.duration)
    expect(duration).toBeGreaterThanOrEqual(3)
    expect(duration).toBeLessThanOrEqual(4)
    expect(await clip.evaluate((v: HTMLVideoElement) => v.loop && v.muted && v.playsInline)).toBe(
      true,
    )
    expect(fetched.has(path)).toBe(true)
    await page.mouse.move(1, 1)
    await expect(clip).toHaveCount(0)
  }
  expect(fetched.size).toBe(loops.length)
})

test('each preview moves and returns to its cover at the loop boundary', async ({ page }) => {
  await page.goto('/?capture=1#work')
  for (const slug of loops) {
    const link = card(page, slug)
    await link.focus()
    const clip = link.locator('video')
    await expect(clip).toHaveCSS('opacity', '1')
    const differences = await clip.evaluate(async (video: HTMLVideoElement) => {
      video.pause()
      const poster = new Image()
      poster.src = video.poster
      await poster.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 200
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      ctx.imageSmoothingQuality = 'high'
      const sample = (image: CanvasImageSource) => {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data
      }
      async function frame(time: number) {
        await new Promise<void>((resolve) => {
          video.addEventListener('seeked', () => resolve(), { once: true })
          video.currentTime = time
        })
        return sample(video)
      }
      const first = await frame(0)
      // Compare mean RGB error, allowing for WebM compression and chroma subsampling.
      const delta = (pixels: Uint8ClampedArray) => {
        let sum = 0
        for (let i = 0; i < pixels.length; i++) sum += Math.abs(pixels[i] - first[i])
        return sum / (canvas.width * canvas.height * 3)
      }
      return {
        cover: delta(sample(poster)),
        middle: delta(await frame(video.duration / 2)),
        last: delta(await frame(video.duration - 0.01)),
      }
    })
    expect(differences.cover, slug).toBeLessThan(7)
    expect(differences.middle, slug).toBeGreaterThan(0.5)
    expect(differences.last, slug).toBeLessThan(1)
  }
})

test('keyboard and pointer can leave the same card independently', async ({ page }) => {
  await page.goto('/?capture=1#work')
  await page.locator('.filters button').last().focus()
  await page.keyboard.press('Tab')
  const first = card(page, loops[0])
  const video = first.locator('video')
  await expect(first).toBeFocused()
  await expect(video).toHaveCSS('opacity', '1')
  await first.hover()
  await page.mouse.move(1, 1)
  await expect(video).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(video).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(video).toHaveCSS('opacity', '1')
  await page.keyboard.press('Tab')
  await expect(video).toHaveCount(0)
})

test('mobile and reduced motion never fetch a loop', async ({ page }) => {
  const fetched = trackMedia(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?capture=1#work')
  for (const width of [390, 1440]) {
    if (width === 1440) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 844 })
    for (const slug of loops) {
      const link = card(page, slug)
      await link.hover()
      await link.focus()
      await expect(link.locator('img')).toBeVisible()
      await expect(page.locator('video')).toHaveCount(0)
    }
  }
  expect(fetched.size).toBe(0)
})

test('Lab freezes an edited poster, preserves its settings and resumes from inspection', async ({
  page,
}) => {
  await page.goto('/lab')
  await page.locator('#word').fill('WAVE')
  await page.getByRole('button', { name: 'Midnight' }).click()
  await page.getByRole('button', { name: 'Inspect motion' }).click()
  const readout = page.locator('.strip-values dd')
  await page.locator('#strip-x').press('Home')
  await page.locator('#bend').press('End')
  await page.locator('#phase').press('Home')
  await expect(readout).toHaveText(['32.5 px', '1.200×'])
  await page.locator('#phase').press('End')
  await expect(readout).toHaveText(['32.5 px', '1.200×'])
  await page.getByRole('button', { name: 'Edit poster' }).click()
  await expect(page.locator('#word')).toHaveValue('WAVE')
  await expect(page.getByRole('button', { name: 'Midnight' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('#bend')).toHaveValue('100')
  const snapshot = () =>
    page.locator('.poster canvas').evaluate((c) => (c as HTMLCanvasElement).toDataURL())
  const frozen = await snapshot()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(async () => (await snapshot()) !== frozen).toBe(true)
})
