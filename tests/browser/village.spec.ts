// The 3D village on Home (SPEC section 18). Here the computer draws 3D. Everywhere else in the tests 3D is off.
import { readdirSync, statSync } from 'node:fs';
import { expect, test, type Page } from './test.ts';
import { problemsOn } from './controls.ts';
import { CHIP, DRAW_3D, goodChip, pretendVoices, remember } from './helpers.ts';

// A computer without a graphics chip draws 3D with its processor. So these tests run one after the other, or they would slow each other down.
test.describe.configure({ mode: 'default' });
test.use({ launchOptions: { args: DRAW_3D } });
const child = { start: 'ga', done: ['ga', 'ma'], traces: {} };
/** Three.js, found by its size: the builder gives the file another name whenever the code is divided in another way. */
const DIR = 'site-for-tests/_astro/', BIG = readdirSync(DIR).filter((f) => f.endsWith('.js') && statSync(DIR + f).size > 300_000);
if (BIG.length !== 1) throw new Error(`Three.js must be one file of its own, found: ${BIG.join(', ') || 'none'}`);
/** Everything that belongs to 3D: its code, its models and its pictures. The still picture is for everybody. */
const files = (page: Page) => { const seen: string[] = []; page.on('request', (r) => { if (BIG.some((f) => r.url().endsWith(f)) || /\/(village|model)\.[^/]*\.js$|\/village\/(?!still-)/.test(r.url())) seen.push(r.url()); }); return seen; };
const in3d = /in-3d/, map = (page: Page) => page.locator('[data-map]'), still = (page: Page) => page.locator('.still img');
/** The still picture is really there, not only its place. */
const stillShows = async (page: Page) => { await expect(still(page)).toBeVisible(); expect(await still(page).evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBeGreaterThan(500); };

for (const lang of ['', 'en/']) test(`3D: the village shows, stays light, and every place still opens (${lang || 'gu/'})`, async ({ page, context }) => {
  test.setTimeout(60_000); // the village starts five times here, drawn by the processor; how quickly a tap is answered has its own tests below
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
  await page.route((u) => BIG.some((f) => u.pathname.endsWith(f)), async (r) => { const res = await r.fetch(); held++; await twoTaps; await r.fulfill({ response: res }); });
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
test('3D: a phone that manages only 4 pictures a second does not have to wait for 10 of them', async ({ page }) => {
  await goodChip(page); await page.addInitScript(() => { window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 250); window.cancelAnimationFrame = (n) => clearTimeout(n); });
  await page.addInitScript(() => { const w = window as unknown as { on?: number; off?: number }; new MutationObserver(() => { const is = !!document.querySelector('.hero.in-3d'); if (is) w.on ??= performance.now(); else if (w.on) w.off ??= performance.now(); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }); });
  await remember(page, 'mor', child); await page.goto('./'); const took = () => page.evaluate(() => { const w = window as unknown as { on?: number; off?: number }; return w.off ? w.off - w.on! : 0; });
  await expect.poll(took, { timeout: 9000 }).toBeGreaterThan(0); expect(await took()).toBeLessThan(1900); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBe('slow');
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
/** Holds one file back until the test lets it go. */
async function hold(page: Page, file: RegExp) { let go = () => {}; const free = new Promise<void>((ok) => { go = ok; }); let asked = 0; await page.route(file, async (r) => { asked++; await free; await r.continue(); }); return { go: () => go(), asked: () => asked }; }
test('turning the phone while the village loads: the picture that fits comes, not the other one', async ({ page }) => {
  await remember(page, 'mor', child); await page.setViewportSize({ width: 390, height: 844 }); const files3d = await hold(page, /\/village\/things\.glb$/); await page.goto('./?3d=keep'); await expect.poll(files3d.asked).toBeGreaterThan(0);
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(200); files3d.go();
  await expect(map(page)).toHaveClass(in3d); await expect(map(page)).toHaveAttribute('data-shape', 'wide'); await page.waitForTimeout(500); await expect(map(page)).toHaveAttribute('data-shape', 'wide'); await expect(page.locator('[data-village]')).toHaveCount(1);
});
test('when the other village cannot load after a turn, turning back brings the first one again', async ({ page }) => {
  await page.route(/\/village\/wide\.glb$/, (r) => r.abort()); await remember(page, 'mor', child); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.setViewportSize({ width: 844, height: 390 }); await expect(map(page)).not.toHaveClass(in3d); await stillShows(page); await page.waitForTimeout(500);
  await page.setViewportSize({ width: 390, height: 844 }); await expect(map(page)).toHaveClass(in3d); await expect(map(page)).toHaveAttribute('data-shape', 'tall');
});
test('when the phone takes the graphics away (a call, another app), the still picture comes, and the next visit is 3D again', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.locator('[data-village]').evaluate((c: HTMLCanvasElement) => c.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(map(page)).not.toHaveClass(in3d); await stillShows(page); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBeNull();
  await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
});
test('the drawn kite stays until the 3D kite is really there', async ({ page }) => {
  await page.addInitScript(() => { const seen: string[] = []; Object.assign(window, { seen }); new MutationObserver(() => { const m = document.querySelector('.hero.in-3d'); if (m && !seen.length) seen.push(getComputedStyle(m.querySelector('.kite-button .kite')!).visibility); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); });
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(['visible']); await expect(page.locator('.kite-button .kite')).toBeHidden();
});
test('a fast screen (120 pictures a second) does not make the phone work more than 60 times a second', async ({ page }) => {
  await page.addInitScript(() => {
    // Drawing costs nothing here, so only the clock decides.
    const p = WebGL2RenderingContext.prototype as unknown as Record<string, () => void>; for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'bufferSubData', 'bufferData']) p[f] = () => {};
    let next = performance.now(); window.requestAnimationFrame = (f) => { next = Math.max(next + 1000 / 120, performance.now()); return window.setTimeout(() => f(performance.now()), next - performance.now()); }; window.cancelAnimationFrame = (n) => clearTimeout(n);
  });
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await expect(page.locator('[data-frames]')).toHaveText(/^\d+$/, { timeout: 9000 }); const rate = Number(await page.locator('[data-frames]').textContent()); console.log(`      ${rate} pictures a second`); expect(rate).toBeLessThanOrEqual(63); expect(rate).toBeGreaterThanOrEqual(30);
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
  await pretendVoices(page); await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const here = page.url();
  const up = await finger(page, way(await middle(page, '.kite-button'), 80, 10), false); await expect.poll(async () => (await turn(page)).x, { timeout: 8000 }).toBeGreaterThan(35);
  await expect(page.locator('.kite-say:visible')).toHaveCSS('opacity', '0'); // the speaker stands aside, so it never covers the word on the kite
  await up(); await expect(page.locator('.kite-say:visible')).toHaveCSS('opacity', '1'); await expect.poll(async () => Math.abs((await turn(page)).x), { timeout: 10_000 }).toBeLessThan(22); expect(page.url()).toBe(here);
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
test('holding the kite for a while opens no menu of the browser over the page', async ({ page }) => {
  await page.addInitScript(() => { const menu: boolean[] = []; Object.assign(window, { menu }); addEventListener('contextmenu', (e) => menu.push(e.defaultPrevented)); });
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const at = await middle(page, '.kite-button'), up = await finger(page, [at], false); await page.waitForTimeout(900);
  const menus = () => page.evaluate(() => (window as unknown as { menu: boolean[] }).menu);
  if (!(await menus()).length) await page.locator('[data-main]').dispatchEvent('contextmenu', { bubbles: true, cancelable: true }); // a real phone sends this after half a second
  expect(await menus()).toEqual([true]); await up();
});
test('a tap on the empty picture opens nothing and breaks nothing', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); const here = page.url(), b = (await map(page).boundingBox())!;
  for (const [x, y] of [[0.06, 0.3], [0.5, 0.76], [0.55, 0.97], [0.9, 0.2]]) await page.touchscreen.tap(b.x + b.width * x!, Math.min(b.y + b.height * y!, 735));
  await page.waitForTimeout(400); expect(page.url()).toBe(here); expect(errors).toEqual([]);
});

// ---- The camera flies to a place
test('a tap on a place flies there and opens it. Back shows the whole village again', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.locator('.at-school a').tap(); await expect(map(page)).toHaveClass(/flying/); await expect(page).toHaveURL(/stage\/1\/$/, { timeout: 15_000 }); // how fast: the next tests
  await page.goBack(); await expect(map(page)).toHaveClass(in3d); await expect(map(page)).not.toHaveClass(/flying/); await expect(page.locator('.at-school .place-word')).toBeVisible(); await expect(page.locator('.at-school')).toHaveCSS('opacity', '1');
});
for (const [what, stuck] of [['the flight', false], ['a flight that never ends', true]] as const) test(`the next page is asked for within 1.1 seconds after the tap: ${what}`, async ({ page }) => {
  await page.addInitScript((still) => {
    // Drawing costs nothing here, so only our own clock decides, also on a computer without a graphics chip.
    const p = WebGL2RenderingContext.prototype as unknown as Record<string, () => void>; for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'bufferSubData', 'bufferData']) p[f] = () => {};
    let tap = 0; addEventListener('click', () => { tap = performance.now(); if (still) window.requestAnimationFrame = () => 0; }, true);
    addEventListener('beforeunload', () => { if (tap) sessionStorage.setItem('took', String(performance.now() - tap)); });
  }, stuck);
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await page.locator('.at-school a').tap(); await expect(page).toHaveURL(/stage\/1\/$/, { timeout: 15_000 });
  const took = Number(await page.evaluate(() => sessionStorage.getItem('took'))); console.log(`      ${what}: ${Math.round(took)} ms`); expect(took).toBeGreaterThan(400); expect(took).toBeLessThan(1300); // 1.1 seconds and a little for a busy computer
});
test('after the flight nothing is drawn any more, so the phone has all its strength for the next page. Back draws again', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { drawn: number }; w.drawn = 0; let last = 0; const p = WebGL2RenderingContext.prototype, one = p.drawElements; p.drawElements = function (...a) { w.drawn++; last = performance.now(); return one.apply(this, a); };
    addEventListener('pagehide', () => { if (last) sessionStorage.setItem('quiet', String(performance.now() - last)); });
  });
  await page.route(/\/stage\/1\/$/, async (r) => { await new Promise((ok) => { setTimeout(ok, 1200); }); await r.continue(); }); // a slow connection
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await page.locator('.at-school a').tap(); await expect(page).toHaveURL(/stage\/1\/$/, { timeout: 9000 });
  expect(Number(await page.evaluate(() => sessionStorage.getItem('quiet')))).toBeGreaterThan(700);
  await page.goBack(); await expect(map(page)).toHaveClass(in3d); const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn), n = await drawn(); await expect.poll(drawn).toBeGreaterThan(n);
});
test('when the next page does not come for a long time (weak signal), the village and its names come back', async ({ page }) => {
  await page.addInitScript(() => addEventListener('pagehide', () => { const m = document.querySelector('[data-map]'); if (m && !sessionStorage.getItem('left')) sessionStorage.setItem('left', m.className); }));
  await page.route(/\/stage\/1\/$/, async (r) => { await new Promise((ok) => { setTimeout(ok, 9500); }); await r.continue(); });
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d); await page.locator('.at-school a').tap({ noWaitAfter: true }); await expect(page).toHaveURL(/stage\/1\/$/, { timeout: 20_000 });
  const left = await page.evaluate(() => sessionStorage.getItem('left')); expect(left).toContain('in-3d'); expect(left).not.toContain('flying');
});
test('two quick taps open only the first place', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.evaluate(() => { for (const p of ['home', 'bus', 'lake']) document.querySelector<HTMLElement>(`.at-${p} .place-main`)!.click(); });
  await expect(page).toHaveURL(/stage\/0\/$/); await page.waitForTimeout(600); await expect(page).toHaveURL(/stage\/0\/$/);
});
test('a tap on the kite while the camera flies to a place changes nothing: the place opens', async ({ page }) => {
  await remember(page, 'mor', child); await page.goto('./?3d=keep'); await expect(map(page)).toHaveClass(in3d);
  await page.evaluate(() => { document.querySelector<HTMLElement>('.at-bus .place-main')!.click(); document.querySelector<HTMLElement>('[data-main]')!.click(); });
  await expect(page).not.toHaveURL(/3d=keep/); await expect(page).toHaveURL(/stage\/3\/$/);
});
test('without 3D a place opens at once', async ({ page }) => { await remember(page, 'mor', child); await page.goto('./'); await page.locator('.at-home a').tap(); await expect(page).toHaveURL(/stage\/0\/$/); });
