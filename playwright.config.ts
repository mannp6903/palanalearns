import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/browser', timeout: 30_000, fullyParallel: true, workers: 4, reporter: [['list']],
  use: { baseURL: 'http://localhost:4322/', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, browserName: 'chromium', timezoneId: 'Asia/Kolkata',
    // Every test runs on a phone that cannot draw 3D, so the whole site is proven without it. village.spec.ts turns 3D on.
    launchOptions: { args: ['--disable-3d-apis'] } },
  webServer: { command: 'node scripts/serve.ts site-for-tests 4322 /', url: 'http://localhost:4322/', reuseExistingServer: true },
});
