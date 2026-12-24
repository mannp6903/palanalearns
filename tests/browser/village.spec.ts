// The 3D village on Home (SPEC section 18). Here the computer draws 3D. Everywhere else in the tests 3D is off.
import { expect, test, type Page } from './test.ts';
import { problemsOn } from './controls.ts';
import { CHIP, DRAW_3D, goodChip, pretendVoices, remember } from './helpers.ts';

test.use({ launchOptions: { args: DRAW_3D } });
const child = { start: 'ga', done: ['ga', 'ma'], traces: {} };
/** Everything that belongs to 3D: its code, its models and its pictures. The still picture is for everybody. */
const files = (page: Page) => { const seen: string[] = []; page.on('request', (r) => { if (/\/village\.[^/]*\.js$|\/village\/(?!still-)/.test(r.url())) seen.push(r.url()); }); return seen; };
const in3d = /in-3d/, map = (page: Page) => page.locator('[data-map]'), still = (page: Page) => page.locator('.still img');
/** The still picture is really there, not only its place. */
const stillShows = async (page: Page) => { await expect(still(page)).toBeVisible(); expect(await still(page).evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBeGreaterThan(500); };

for (const lang of ['', 'en/']) test(`3D: the village shows, stays light, and every place still opens (${lang || 'gu/'})`, async ({ page, context }) => {
  const outside: string[] = [], errors: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4322\/|data:|blob:)/.test(r.url())) outside.push(r.url()); }); page.on('pageerror', (e) => errors.push(e.message));
  await pretendVoices(page); await remember(page, 'mor', child); await page.goto(`${lang}?3d=keep`);
  await expect(page.locator('[data-map]')).toHaveClass(in3d); await expect(page.locator('[data-village]')).toBeVisible();
  const n = Number(await page.locator('[data-map]').getAttribute('data-triangles')); console.log(`      the 3D village has ${n} triangles (limit 25,000)`);
  expect(n).toBeGreaterThan(5000); expect(n).toBeLessThan(25_000);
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
  await page.locator('[data-to-2d]').click(); await expect(page.locator('[data-map]')).not.toHaveClass(in3d); await expect(page.locator('[data-village]')).toBeHidden(); await stillShows(page);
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
  await expect(page.locator('[data-map]')).not.toHaveClass(in3d, { timeout: 12_000 }); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBe('slow');
  await stillShows(page); await page.reload(); await page.waitForTimeout(800); await expect(page.locator('[data-map]')).not.toHaveClass(in3d);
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

test('a new child sees the village in 3D on a good phone, with one big button and nothing else to choose', async ({ page }) => {
  await goodChip(page); await page.goto('./'); await expect(map(page)).toHaveClass(in3d);
  await expect(page.locator('[data-main]')).toBeVisible(); await expect(page.locator('.hero .place')).toHaveCount(4); for (const p of await page.locator('.hero .place').all()) await expect(p).toBeHidden();
  await page.locator('[data-main]').tap(); await expect(page).toHaveURL(/animals\/#go$/);
});
test('when a 3D file does not arrive, the still village stays, everything works, and the next visit tries again', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); let stop = true;
  await page.route(/\/village\/things\.glb$/, (r) => (stop ? r.abort() : r.continue())); await remember(page, 'mor', child);
  await page.goto('./?3d=keep'); await page.waitForTimeout(1200); await expect(map(page)).not.toHaveClass(in3d); await stillShows(page); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBeNull();
  await page.locator('.at-bus a').tap(); await expect(page).toHaveURL(/stage\/3\/$/); expect(errors).toEqual([]);
  stop = false; await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
});
test('turning the phone gives the other village, and only one is running', async ({ page }) => {
  await remember(page, 'mor', child); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await expect(map(page)).toHaveAttribute('data-shape', 'tall');
  await page.setViewportSize({ width: 844, height: 390 }); await expect(map(page)).toHaveAttribute('data-shape', 'wide'); await expect(map(page)).toHaveClass(in3d); await expect(page.locator('[data-village]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(844); expect(Number(await map(page).getAttribute('data-triangles'))).toBeLessThan(25_000);
});

// ---- The finger and the kite
const turn = (page: Page) => page.locator('[data-turn]').evaluate((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return { x: m.e, y: m.f }; });
const middle = async (page: Page, what: string) => { const b = (await page.locator(what).boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height * 0.4 }; };
/** A real finger: down, along the points, up. Playwright's own touch can only tap. */
async function finger(page: Page, points: { x: number; y: number }[], lift = true) {
  const c = await page.context().newCDPSession(page), send = (type: 'touchStart' | 'touchMove' | 'touchEnd', p?: { x: number; y: number }) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
  await send('touchStart', points[0]); for (const p of points.slice(1)) { await send('touchMove', p); await page.waitForTimeout(16); } if (lift) await send('touchEnd');
  return () => send('touchEnd');
}
const way = (a: { x: number; y: number }, dx: number, dy: number, n = 10) => Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + (dx * i) / n, y: a.y + (dy * i) / n }));

test('the kite follows the finger, opens nothing, and flies back', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const here = page.url();
  const up = await finger(page, way(await middle(page, '.kite-button'), 80, 10), false); await expect.poll(async () => (await turn(page)).x, { timeout: 8000 }).toBeGreaterThan(35);
  await up(); await expect.poll(async () => Math.abs((await turn(page)).x), { timeout: 10_000 }).toBeLessThan(22); expect(page.url()).toBe(here);
  await page.locator('[data-main]').tap(); await expect(page).toHaveURL(/lesson\/na\/$/); // a plain tap still opens the lesson
});
test('a swipe up on the kite moves the page, it does not get stuck on the kite', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const here = page.url();
  await finger(page, way(await middle(page, '.kite-button'), 0, -160, 16)); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60); expect(page.url()).toBe(here);
});
test('the kite works with a keyboard too', async ({ page }) => { await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await page.locator('[data-main]').focus(); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/lesson\/na\/$/); });
test('after a pull with the finger, Enter opens the lesson at the first press', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await finger(page, way(await middle(page, '.kite-button'), -70, 6)); await page.waitForTimeout(200);
  await page.locator('[data-main]').focus(); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/lesson\/na\/$/);
});
test('a tap on the empty picture opens nothing and breaks nothing', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const here = page.url(), b = (await map(page).boundingBox())!;
  for (const [x, y] of [[0.06, 0.3], [0.5, 0.76], [0.55, 0.97], [0.9, 0.2]]) await page.touchscreen.tap(b.x + b.width * x!, Math.min(b.y + b.height * y!, 735));
  await page.waitForTimeout(400); expect(page.url()).toBe(here); expect(errors).toEqual([]);
});

// ---- The camera flies to a place
test('a tap on a place flies there and opens it. Back shows the whole village again', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.locator('.at-school a').tap(); await expect(map(page)).toHaveClass(/flying/); await expect(page).toHaveURL(/stage\/1\/$/, { timeout: 3500 });
  await page.goBack(); await expect(map(page)).toHaveClass(in3d); await expect(map(page)).not.toHaveClass(/flying/); await expect(page.locator('.at-school .place-word')).toBeVisible(); await expect(page.locator('.at-school')).toHaveCSS('opacity', '1');
});
test('two quick taps open only the first place', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.evaluate(() => { for (const p of ['home', 'bus', 'lake']) document.querySelector<HTMLElement>(`.at-${p} .place-main`)!.click(); });
  await expect(page).toHaveURL(/stage\/0\/$/); await page.waitForTimeout(600); await expect(page).toHaveURL(/stage\/0\/$/);
});
test('without 3D a place opens at once', async ({ page }) => { await remember(page, 'mor', child); await page.goto('./'); await page.locator('.at-home a').tap(); await expect(page).toHaveURL(/stage\/0\/$/); });
