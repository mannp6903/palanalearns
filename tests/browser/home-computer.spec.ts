// Home on a computer: a mouse, a big window and the full village.
import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { box, DRAW_3D, goodChip, openHome as open } from './helpers.ts';

// A computer without a graphics chip draws 3D with its processor. So these tests run one after the other, or they would slow each other down.
test.describe.configure({ mode: 'default' });
test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 800 }, launchOptions: { args: DRAW_3D } });
test('the first screen is the village, and under it "Today" stands beside the other ways', async ({ page }) => {
  await open(page, 1280, 800); const hero = await box(page, '[data-map]'); expect(hero.h).toBeGreaterThan(760);
  const today = await box(page, '.today'), make = await box(page, '.places a[href$="/make/"]'); expect(today.right).toBeLessThan(make.left); expect(make.top).toBeLessThan(today.bottom); expect(today.left).toBeGreaterThanOrEqual(40);
  expect(await problemsOn(page, 'Home', 1280)).toEqual([]);
});
for (const [w, h] of [[1280, 800], [1920, 1080], [1366, 768]] as const) test(`${w} x ${h}: the kite, all four places and Help are on the first screen`, async ({ page }) => {
  await open(page, w, h); for (const what of ['.kite-button', '.at-school', '.at-lake', '.at-home', '.at-bus', '.top a[href$="/help/"]']) { const b = await box(page, what); expect(b.top, what).toBeGreaterThanOrEqual(0); expect(b.bottom, what).toBeLessThanOrEqual(h); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});
test('3D: a good computer draws the full village, under 150,000 triangles, and the mouse pulls the kite without opening it', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { value: 8 })); await goodChip(page); await open(page, 1280, 800, './?3d=keep');
  await expect(page.locator('[data-map]')).toHaveClass(/in-3d/, { timeout: 15_000 }); const n = Number(await page.locator('[data-map]').getAttribute('data-triangles')); console.log(`      the 3D village has ${n} triangles on a computer (limit 150,000)`); expect(n).toBeGreaterThan(30_000); expect(n).toBeLessThan(150_000);
  const k = await box(page, '.kite-button'), here = page.url(); await page.mouse.move(k.x, k.top + 80); await page.mouse.down(); await page.mouse.move(k.x - 90, k.top + 90, { steps: 4 });
  await expect.poll(() => page.locator('[data-turn]').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e), { timeout: 12_000 }).toBeLessThan(-30); await page.mouse.up(); await page.waitForTimeout(300); expect(page.url()).toBe(here);
  expect(await problemsOn(page, 'Home in 3D', 1280)).toEqual([]);
});
test('Ctrl and a click opens a place in a new tab, and the village stays', async ({ page, context }) => {
  await open(page, 1280, 800, './?3d=keep'); await expect(page.locator('[data-map]')).toHaveClass(/in-3d/, { timeout: 15_000 }); const other = context.waitForEvent('page'); await page.locator('.at-school a').click({ modifiers: ['Control'] });
  // A test computer without a graphics chip draws the village with its processor, so the new tab gets as much time as the village itself.
  await expect(await other).toHaveURL(/stage\/1\/$/, { timeout: 15_000 }); await expect(page.locator('[data-map]')).not.toHaveClass(/flying/);
});
