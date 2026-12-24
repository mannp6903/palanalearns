import { defineConfig } from '@playwright/test';
export default defineConfig<object, { noInternet: boolean }>({
  testDir: 'tests/browser', timeout: 30_000, fullyParallel: true, workers: 4, reporter: [['list']],
  use: { baseURL: 'http://localhost:4322/', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, browserName: 'chromium', timezoneId: 'Asia/Kolkata',
    // Every test runs on a phone that cannot draw 3D, so the whole site is proven without it. village.spec.ts turns 3D on.
    launchOptions: { args: ['--disable-3d-apis'] } },
  projects: [
    // Saving for later is off here, so that every page is really loaded and the tests can change what comes back. offline.spec.ts turns it on.
    { name: 'with internet', use: { serviceWorkers: 'block' } },
    // The same tests again, on a phone that saved our pages and then lost the internet.
    { name: 'without internet', testMatch: /(path|makers|pages|every-page)\.spec\.ts$/, grepInvert: /@online/, use: { serviceWorkers: 'allow', noInternet: true } },
  ],
  webServer: { command: 'node scripts/serve.ts site-for-tests 4322 /', url: 'http://localhost:4322/', reuseExistingServer: true },
});
