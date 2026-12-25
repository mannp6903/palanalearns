// The celebration in 3D (design of 24 December 2026, part 3). Here the computer draws 3D.
import { expect, test, type Page } from './test.ts';
import { STAGE_0, stepsFor } from '../../src/lib/path.ts';
import { DRAW_3D, goodChip, pretendVoices, remember } from './helpers.ts';

test.describe.configure({ mode: 'default' });
test.use({ launchOptions: { args: DRAW_3D } });
const child = { start: 'ga', done: [...stepsFor('ga'), ...STAGE_0, 'hand'], traces: {}, party: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
const hero = (page: Page) => page.locator('[data-party]'), in3d = /in-3d/;
/** With the lion: it has the most triangles of the eight animals. */
const open = async (page: Page, stage: number, query = '&3d=keep') => { await pretendVoices(page); await remember(page, 'sinh', child); await page.goto(`party/?stage=${stage}${query}`); };

for (const [w, h] of [[360, 740], [1280, 720]] as const) test(`3D: every stage has its celebration, light enough for a phone or a tablet (${w}x${h})`, async ({ page }) => {
  test.setTimeout(90_000); await page.setViewportSize({ width: w, height: h }); const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  for (let n = 0; n <= 8; n++) {
    await open(page, n); await expect(hero(page), `stage ${n}`).toHaveClass(in3d, { timeout: 15_000 }); const many = Number(await hero(page).getAttribute('data-triangles')); console.log(`      celebration of stage ${n} at ${w}px: ${many} triangles (limit 25,000)`);
    expect(many).toBeGreaterThan(5000); expect(many, `stage ${n}`).toBeLessThan(25_000); // this browser has a finger and no mouse, so the wide one is a tablet await expect(page.locator('[data-on]')).toBeInViewport({ ratio: 1 });
  }
  expect(errors).toEqual([]);
});
test('3D: the drawn kite, animal and flowers make room, and the words and "next" stay', async ({ page }) => {
  await open(page, 7); await expect(hero(page)).toHaveClass(in3d); await expect(page.locator('.party-kite .kite')).toBeHidden(); await expect(page.locator('.petals')).toBeHidden(); await expect(page.locator('[data-board] h1')).toBeVisible();
  const shot = await hero(page).screenshot(); expect(shot.length).toBeGreaterThan(20_000); await page.locator('[data-on]').tap(); await expect(page).not.toHaveURL(/party/);
});
test('3D: too slow, switched off on Home, or the files do not come: the drawn celebration plays', async ({ page }) => {
  await goodChip(page); await page.addInitScript(() => localStorage.setItem('palana:3d', 'off')); await open(page, 1, ''); await expect(hero(page)).toHaveClass(/\bgo\b/); await expect(hero(page)).not.toHaveClass(in3d); await expect(page.locator('.party-kite .kite')).toBeVisible();
  await page.addInitScript(() => localStorage.removeItem('palana:3d')); await page.route(/\.glb$/, (r) => r.abort()); await page.reload(); await expect(hero(page)).toHaveClass(/\bgo\b/, { timeout: 8000 }); await expect(hero(page)).not.toHaveClass(in3d); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBeNull();
});
test('3D: files that come very late do not start the celebration again', async ({ page }) => {
  await goodChip(page); let go = () => {}; const wait = new Promise<void>((ok) => { go = ok; }); await page.route(/tall\.glb$/, async (r) => { await wait; await r.continue(); });
  await open(page, 1, ''); await expect(hero(page)).toHaveClass(/\bgo\b/, { timeout: 8000 }); go(); await page.waitForTimeout(1500); await expect(hero(page)).not.toHaveClass(in3d); await expect(page.locator('.party-kite .kite')).toBeVisible();
});
test('3D: it stays light to the end, whatever comes and goes', async ({ page }) => {
  test.setTimeout(60_000); await page.setViewportSize({ width: 1280, height: 720 }); await open(page, 6); await expect(hero(page)).toHaveClass(in3d, { timeout: 15_000 });
  let most = 0; for (let i = 0; i < 20; i++) { most = Math.max(most, Number(await hero(page).getAttribute('data-triangles'))); await page.waitForTimeout(500); } expect(most).toBeGreaterThan(5000); expect(most).toBeLessThan(25_000);
});
