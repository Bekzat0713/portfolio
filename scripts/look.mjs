import { chromium } from '@playwright/test'
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message.slice(0, 500)))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 500))
  })
  for (const size of process.argv.slice(2)) {
    const [width, height, y = 0] = size.split('x').map(Number)
    await page.setViewportSize({ width, height })
    const response = await page.goto(
      (process.env.BASE_URL || 'http://127.0.0.1:3016') + (process.env.ROUTE || '/?capture=1'),
      { timeout: 90000 },
    )
    await page.evaluate(async (y) => {
      await document.fonts.ready
      scrollTo({ top: y, behavior: 'instant' })
    }, y)
    await page.waitForTimeout(Number(process.env.WAIT_MS || 600))
    console.log(
      response.status(),
      size,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.body.scrollHeight,
        ...Array.from(document.querySelectorAll('h1 span')).map((s) => s.clientWidth),
      ]),
    )
    await page.screenshot({ path: 'test-results/view-' + size + '.png' })
  }
} finally {
  await browser.close()
}
