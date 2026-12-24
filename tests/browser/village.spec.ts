// The 3D village on Home (SPEC section 18). Here the computer draws 3D. Everywhere else in the tests 3D is off.
import { expect, test, type Page } from '@playwright/test';
import { problemsOn } from './controls.ts';
import { CHIP, DRAW_3D, goodChip, pretendVoices, remember } from './helpers.ts';

test.use({ launchOptions: { args: DRAW_3D } });
const child = { start: 'ga', done: ['ga', 'ma'], traces: {} };
const files = (page: Page) => { const seen: string[] = []; page.on('request', (r) => { if (/\/village\.[^/]*\.js$/.test(r.url())) seen.push(r.url()); }); return seen; };
const in3d = /in-3d/;

for (const lang of ['', 'en/']) test(`3D: the village shows, stays light, and every place still opens (${lang || 'gu/'})`, async ({ page, context }) => {
  const outside: string[] = [], errors: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4322\/|data:|blob:)/.test(r.url())) outside.push(r.url()); }); page.on('pageerror', (e) => errors.push(e.message));
  await pretendVoices(page); await remember(page, 'mor', child); await page.goto(`${lang}?3d=keep`);
  await expect(page.locator('[data-map]')).toHaveClass(in3d); await expect(page.locator('[data-village]')).toBeVisible();
  const n = Number(await page.locator('[data-map]').getAttribute('data-triangles')); console.log(`      the 3D village has ${n} triangles (limit 25,000)`);
  expect(n).toBeGreaterThan(500); expect(n).toBeLessThan(25_000);
  expect(await problemsOn(page, `${lang} Home in 3D`)).toEqual([]);
  // Something is really drawn: the middle of the picture is not empty.
  const shot = await page.locator('[data-map]').screenshot(); expect(shot.length).toBeGreaterThan(20_000);
  for (const [place, stage] of [['school', 1], ['lake', 2], ['home', 0], ['bus', 3]] as const) {
    await page.goto(`${lang}?3d=keep`); await expect(page.locator('[data-map]')).toHaveClass(in3d);
    await page.locator(`.at-${place} a`).tap(); await expect(page).toHaveURL(new RegExp(`${lang}stage/${stage}/$`));
  }
  expect(outside).toEqual([]); expect(errors).toEqual([]); expect(await context.cookies()).toEqual([]);
});

test('3D: the child can choose the simple village, and that is remembered', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(page.locator('[data-map]')).toHaveClass(in3d);
  await page.locator('[data-to-2d]').click(); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await expect(page.locator('[data-village]')).toBeHidden(); await expect(page.locator('.at-school .place-pic')).toBeVisible();
  await page.goto('./?3d=keep'); await expect(page.locator('[data-to-3d]')).toBeVisible(); await page.waitForTimeout(500); await expect(page.locator('[data-map]')).not.toHaveClass(in3d);
  await page.locator('[data-to-3d]').click(); await expect(page.locator('[data-map]')).toHaveClass(in3d);
  await page.goto('./?3d=keep'); await expect(page.locator('[data-map]')).toHaveClass(in3d);
});

test('3D: tapping while it loads never starts two villages, and none is left running', async ({ page }) => {
  await page.addInitScript(() => { const w = window as unknown as { drawn: number }; w.drawn = 0; const p = WebGL2RenderingContext.prototype, one = p.drawElements, two = p.drawArrays; p.drawElements = function (...a) { w.drawn++; return one.apply(this, a); }; p.drawArrays = function (...a) { w.drawn++; return two.apply(this, a); }; });
  // The big 3D file comes slowly, as in a village with a weak signal. It arrives after the second tap, however slow this computer is.
  let tapped = () => {}; const twoTaps = new Promise<void>((ok) => { tapped = ok; }); let held = 0;
  await page.route(/\/village\.[^/]*\.js$/, async (r) => { const res = await r.fetch(); if ((await res.body()).length > 100_000) { held++; await twoTaps; } await r.fulfill({ response: res }); });
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await page.locator('[data-to-3d]').click(); await page.locator('[data-to-3d]').click();
  await expect.poll(() => held).toBe(1); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); tapped();
  await expect(page.locator('[data-map]')).toHaveClass(in3d); await page.waitForTimeout(500); await expect(page.locator('[data-village]')).toHaveCount(1);
  await page.locator('[data-to-2d]').click(); await page.waitForTimeout(300);
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn); const n = await drawn(); expect(n).toBeGreaterThan(0); await page.waitForTimeout(1000); expect(await drawn()).toBe(n);
});
test('3D: under 30 frames a second it goes back to the simple village, and remembers', async ({ page }) => {
  await goodChip(page); await page.addInitScript(() => {
    // A slow phone: 20 frames a second.
    window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 45); window.cancelAnimationFrame = (n) => clearTimeout(n);
  });
  await remember(page, 'mor', child); await page.goto('./'); await expect(page.locator('[data-map]')).toHaveClass(in3d);
  await expect(page.locator('[data-map]')).not.toHaveClass(in3d, { timeout: 8000 }); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBe('slow');
  await expect(page.locator('.at-school .place-pic')).toBeVisible(); await page.reload(); await page.waitForTimeout(800); await expect(page.locator('[data-map]')).not.toHaveClass(in3d);
});

test('3D: a very slow phone is back in the simple village after about a second', async ({ page }) => {
  await goodChip(page); await page.addInitScript(() => { window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 100); window.cancelAnimationFrame = (n) => clearTimeout(n); });
  await remember(page, 'mor', child); await page.goto('./'); await expect(page.locator('[data-map]')).toHaveClass(in3d);
  const start = Date.now(); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); expect(Date.now() - start).toBeLessThan(2000); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBe('slow');
});
test('3D starts by itself on a phone that can do it, and never without a graphics chip', async ({ page, context }) => {
  await remember(page, 'mor', child); await page.goto('./'); await page.waitForTimeout(800); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await expect(page.locator('[data-switch-3d]')).toBeHidden();
  const other = await context.newPage(); await goodChip(other); await other.goto('./'); await expect(other.locator('[data-map]')).toHaveClass(in3d);
});

const weak: [name: string, change: () => void][] = [
  ['data saver is on', () => Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' } })],
  ['the connection is slow', () => Object.defineProperty(navigator, 'connection', { value: { saveData: false, effectiveType: '3g' } })],
  ['the phone has little memory', () => Object.defineProperty(navigator, 'deviceMemory', { value: 1 })],
  ['the phone has an old browser that cannot ask', () => { delete (window as { Worker?: unknown }).Worker; }],
];
for (const [name, change] of weak) test(`2D stays, and the 3D file is never downloaded, when ${name}`, async ({ page }) => {
  // Only this one thing is different: the graphics chip of this phone says it is fine.
  await goodChip(page);
  await page.addInitScript(change); const seen = files(page); await remember(page, 'mor', child);
  await page.goto('./'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500);
  await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await expect(page.locator('[data-switch-3d]')).toBeHidden(); await small(page, seen);
});
test('2D stays, and the 3D file is never downloaded, when the phone has no 3D', async ({ page }) => {
  const seen = files(page); let asked = 0; await remember(page, 'mor', child);
  await page.route(CHIP, async (r) => { asked++; const res = await r.fetch(); await r.fulfill({ response: res, body: `OffscreenCanvas.prototype.getContext=()=>null;${await res.text()}` }); });
  await page.goto('./'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500); expect(asked).toBe(1);
  await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await expect(page.locator('[data-switch-3d]')).toBeHidden(); await small(page, seen);
});
test('the page never waits for the graphics chip: it is asked beside the page, after the page is ready', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { inPage: number; ready: boolean; askedReady?: boolean }; w.inPage = 0; w.ready = false; addEventListener('load', () => { w.ready = true; });
    const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, o?: object) { if (kind.startsWith('webgl')) w.inPage++; return real.call(this, kind as '2d', o); } as typeof real;
    const Real = window.Worker; window.Worker = class extends Real { constructor(u: string | URL, o?: WorkerOptions) { w.askedReady = w.ready; super(u, o); } };
  });
  await remember(page, 'mor', child); await page.goto('./'); await expect.poll(() => page.evaluate(() => (window as unknown as { askedReady?: boolean }).askedReady)).toBe(true);
  await page.waitForTimeout(500); expect(await page.evaluate(() => (window as unknown as { inPage: number }).inPage)).toBe(0); await expect(page.locator('[data-map]')).not.toHaveClass(in3d);
});
/** The little script that decides is allowed. The big 3D file is not. */
async function small(page: Page, seen: string[]) { for (const u of seen) { const size = (await (await page.request.get(u)).body()).length; expect(size, u).toBeLessThan(10_000); } }

test.describe('reduce motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('2D stays when the phone asks for less motion', async ({ page }) => { const seen = files(page); await remember(page, 'mor', child); await page.goto('./'); await page.waitForTimeout(800); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await small(page, seen); });
});
test('a new child does not download the village at all', async ({ page }) => { const seen = files(page); await page.goto('./'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(500); expect(seen).toEqual([]); });
