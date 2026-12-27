import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 8000 },
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:3027',
    channel: process.env.CHANNEL || 'chrome',
    screenshot: 'only-on-failure',
  },
  globalSetup: process.env.BASE_URL ? undefined : './tests/server.ts',
})
