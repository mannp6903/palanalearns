// Pages change softly: the browser melts one page into the next, and the tapped picture flies to its place (src/client/move.ts, src/styles/global.css).
import { expect, test, type Page } from '@playwright/test';
import { pretendVoices, remember } from './helpers.ts';
import { PAGES } from './pages.ts';

const child = { start: 'ga', done: ['ga', 'ma'], traces: {} };
type Seen = { names: string[]; moved: boolean; ready: string };
// Every page writes down the names it had when it left and when it came, and if the browser really moved between them.
const watch = (page: Page) => page.addInitScript(() => {
  const names = () => [...document.querySelectorAll('body, body *')].filter((e) => e.checkVisibility()).map((e) => getComputedStyle(e).viewTransitionName).filter((n) => n && n !== 'none');
  const note = (k: string, v: unknown) => sessionStorage.setItem(k, JSON.stringify(v));
  addEventListener('pageswap', (e) => note('left', { names: names(), moved: !!(e as PageSwapEvent).viewTransition }));
  addEventListener('pagereveal', (e) => { const t = (e as PageRevealEvent).viewTransition, came = { names: names(), moved: !!t, ready: '' };
    note('came', came); void t?.ready.then(() => note('came', { ...came, ready: 'yes' }), (x: Error) => note('came', { ...came, ready: x.message })); });
});
const noted = (page: Page, k: 'left' | 'came') => page.evaluate((k) => JSON.parse(sessionStorage.getItem(k) ?? 'null') as Seen, k);
const count = (s: Seen, name: string) => s.names.filter((n) => n === name).length;

test.beforeEach(async ({ page }) => { await pretendVoices(page); await remember(page, 'mor', child); await watch(page); });

// (The page before an outside link has no picture yet when it comes: it stays hidden until the phone has checked the link again.)
for (const [from, tap, to] of [['explore/', 'a.tile-main[href$="explore/stories/"]', /explore\/stories\/$/], ['road/', '[data-place="4"] .place-main', /stage\/4\/$/]] as const)
  test(`the tapped picture flies from ${from} to the next page @online`, async ({ page }) => {
    await page.goto(from); await page.locator(tap).click(); await page.waitForURL(to); await expect.poll(async () => (await noted(page, 'came')).ready).toBe('yes');
    const left = await noted(page, 'left'), came = await noted(page, 'came');
    expect(left.moved && came.moved).toBe(true); expect(count(left, 'chosen'), `${from}: the tapped picture`).toBe(1); expect(count(came, 'chosen'), 'its place on the next page').toBe(1); expect(count(left, 'top') + count(came, 'top')).toBe(2);
  });

test('from Home the village becomes the picture on top of the stage page @online', async ({ page }) => {
  await page.goto('./'); await page.locator('[data-spot="school"] .place-main').click(); await page.waitForURL(/stage\/1\/$/); await expect.poll(async () => (await noted(page, 'came')).ready).toBe('yes');
  expect(count(await noted(page, 'left'), 'place')).toBe(1); expect(count(await noted(page, 'came'), 'place')).toBe(1);
});

test('no page uses a name twice, or the browser would not move at all @online', async ({ page }) => {
  for (const width of [360, 1366]) { await page.setViewportSize({ width, height: 768 });
    for (const p of PAGES) { await page.goto(p); const { names } = await noted(page, 'came'); expect(new Set(names).size, `${p} at ${width}: ${names}`).toBe(names.length); } }
});

test('Back: the page is complete and can be tapped again @online', async ({ page }) => {
  await page.goto('explore/'); const tile = page.locator('a.tile-main[href$="explore/stories/"]');
  for (let i = 0; i < 2; i++) { await tile.click(); await page.waitForURL(/stories\/$/); await page.goBack(); await page.waitForURL(/explore\/$/); await expect(tile.locator('.pic')).toBeVisible(); expect(count({ ...(await noted(page, 'came')) }, 'chosen')).toBeLessThanOrEqual(1); }
  // Another tile after that: only its own picture has the name.
  await page.locator('a.tile-main[href$="explore/science/"]').click(); await page.waitForURL(/science\/$/); expect(count(await noted(page, 'left'), 'chosen')).toBe(1);
});

test('an impatient child who taps again and again opens the page once, and can try again later @online', async ({ page }) => {
  let asked = 0; await page.goto('explore/');
  await page.route('**/explore/stories/', async (r) => { asked++; await new Promise((ok) => { setTimeout(ok, 1500); }); await r.continue().catch(() => {}); });
  await page.locator('a.tile-main[href$="explore/stories/"]').evaluate((a: HTMLElement) => { for (const ms of [0, 200, 400]) setTimeout(() => a.click(), ms); }); await page.waitForURL(/stories\/$/); expect(asked).toBe(1);
});
test('a page that does not come: after 3 seconds the same button works again @online', async ({ page }) => {
  let asked = 0; await page.goto('explore/'); await page.route('**/explore/stories/', async (r) => { asked++; if (asked > 1) await r.continue(); });
  await page.locator('a.tile-main[href$="explore/stories/"]').evaluate((a: HTMLElement) => { for (const ms of [0, 3200]) setTimeout(() => a.click(), ms); }); await page.waitForURL(/stories\/$/); expect(asked).toBe(2);
});

test('with "reduce motion" pages open without any movement @online', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('explore/'); await page.locator('a.tile-main[href$="explore/stories/"]').click(); await page.waitForURL(/stories\/$/);
  expect((await noted(page, 'came')).moved).toBe(false);
});
