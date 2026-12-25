import { defineConfig } from '@playwright/test';
export default defineConfig<object, { noInternet: boolean }>({
  testDir: 'tests/browser', timeout: 30_000, fullyParallel: true, workers: 4, reporter: [['list']],
  use: { baseURL: 'http://localhost:4322/', viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, browserName: 'chromium', timezoneId: 'Asia/Kolkata',
    // Every test runs on a phone that cannot draw 3D, so the whole site is proven without it. village.spec.ts and turn.spec.ts turn 3D on.
    launchOptions: { args: ['--disable-3d-apis'] } },
  projects: [
    // Saving for later is off here, so that every page is really loaded and the tests can change what comes back. offline.spec.ts turns it on.
    { name: 'with internet', testIgnore: /(live|village|home-computer|turn|party-3d)\.spec\.ts$/, use: { serviceWorkers: 'block' } },
    // The village and the models in 3D. A test computer without a graphics chip draws it with its processor, so on GitHub these tests have a computer of their own (.github/workflows/checks.yml).
    { name: 'in 3D', testMatch: /(village|home-computer|turn|party-3d)\.spec\.ts$/, use: { serviceWorkers: 'block' } },
    // The same tests again, on a phone that saved our pages and then lost the internet.
    { name: 'without internet', testMatch: /(path|makers|pages|every-page)\.spec\.ts$/, grepInvert: /@online/, use: { serviceWorkers: 'allow', noInternet: true } },
    // The live site, built with pretend approvals.
    { name: 'live site', testMatch: /live\.spec\.ts$/, use: { serviceWorkers: 'block', baseURL: 'http://localhost:4323/' } },
  ],
  webServer: [
    { command: 'node scripts/serve.ts site-for-tests 4322 /', url: 'http://localhost:4322/', reuseExistingServer: true },
    { command: 'node scripts/serve.ts .live-browser 4323 /', url: 'http://localhost:4323/', reuseExistingServer: true },
  ],
});
