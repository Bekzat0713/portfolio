import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
mkdirSync('screenshots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' })
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(-800))
    })
    await p.goto((process.env.BASE_URL || 'http://127.0.0.1:3016') + '/?capture=1')
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => {
      document.documentElement.classList.add('animate-in', 'intro-on')
      document.getAnimations().forEach((a) => {
        a.pause()
        a.currentTime = 299
      })
    })
    for (const t of [300, 745, 1850]) {
      await p.evaluate(
        (time) =>
          document.getAnimations().forEach((a) => {
            a.currentTime = time
          }),
        t,
      )
      await p.screenshot({ path: 'screenshots/intro-' + width + '-' + t + '.jpg', quality: 92 })
    }
    await p.evaluate(() => {
      document.documentElement.classList.remove('animate-in', 'intro-on')
      document.querySelector('.journey').scrollIntoView({ behavior: 'instant' })
    })
    await p.waitForTimeout(700)
    await p.screenshot({ path: 'screenshots/journey-' + width + '.jpg', quality: 92 })
    await p.close()
  }
} finally {
  await browser.close()
}
