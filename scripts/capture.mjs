import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const page = await browser.newPage({ deviceScaleFactor: 1 })
const base = process.env.BASE_URL || 'http://127.0.0.1:3016'
mkdirSync('screenshots', { recursive: true })
async function load(width, height, path = '/') {
  await page.setViewportSize({ width, height })
  await page.goto(base + path + '?capture=1')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(350)
}
try {
  await load(1200, 750)
  await page.screenshot({
    path: 'public/preview.png',
    clip: { x: 0, y: 70, width: 1200, height: 630 },
  })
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
    if (process.argv.includes('--sections')) continue
    await load(width, height)
    await page.screenshot({ path: 'screenshots/hero-' + width + '.jpg', quality: 92 })
    if (width === 390)
      await page.locator('.hero').screenshot({ path: 'screenshots/mobile.jpg', quality: 92 })
  }
  for (const [id, path, selector] of [
    ['about', '/', '#about'],
    ['events', '/', '.notes'],
    ['contact', '/', '#contact'],
    ['work', '/', '#work'],
    ['gbn', '/work/gbn', 'article'],
    ['lab', '/lab', '.playground'],
    ['journal', '/field-notes/codex-meetup-2026', 'article'],
  ]) {
    await load(1440, 900, path)
    await page.locator(selector).scrollIntoViewIfNeeded()
    await page.waitForTimeout(650)
    await page.locator(selector).screenshot({
      path: 'screenshots/' + id + '.jpg',
      quality: 89,
      style: 'header, .skip { visibility: hidden !important; }',
    })
  }
  await load(390, 844)
  await page.locator('.connect').click()
  const modal = page.getByRole('dialog')
  await modal.locator('canvas').waitFor()
  await page.waitForTimeout(600)
  await page.screenshot({ path: 'screenshots/card.jpg', quality: 94 })
  await modal.getByText('Make a meeting poster').click()
  await modal.getByLabel('Your name').fill('Aida')
  await modal.getByLabel('What did we talk about?').fill('Creative coding in Kuala Lumpur')
  await page.waitForTimeout(200)
  await page.screenshot({ path: 'screenshots/meeting.jpg', quality: 94 })
  const download = page.waitForEvent('download')
  await modal.getByText('Save poster as PNG').click()
  await (await download).saveAs('screenshots/meeting-example.png')
} finally {
  await browser.close()
}
