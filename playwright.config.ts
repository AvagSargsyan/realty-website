import { defineConfig, devices } from '@playwright/test'

import { config as loadEnv } from 'dotenv'

// Same files as Next.js: .env.local (your machine) first, then .env. Already-set variables win (e.g. CI).
loadEnv({ path: ['.env.local', '.env'] })

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  // CI: failures as GitHub annotations (readable on the commit), progress in the log, and the HTML report
  // kept as an artifact (see .github/workflows/ci.yml)
  reporter: process.env.CI ? [['github'], ['line'], ['html', { open: 'never' }]] : 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
  // CI tests the production build (built after seeding, see .github/workflows/ci.yml); locally the dev server
  webServer: {
    command: process.env.CI ? 'pnpm start' : 'pnpm dev',
    reuseExistingServer: !process.env.CI,
    url: 'http://localhost:3000',
    timeout: 180_000,
  },
})
