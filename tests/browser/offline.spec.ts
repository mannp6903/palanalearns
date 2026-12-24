// Our own pages without internet (SPEC section 18). The first tests use the real site, the others a small one that can change.
import type { BrowserContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { problemsOn } from './controls.ts';
import { card, finishLesson, pretendVoices, remember, said, saved } from './helpers.ts';
import { OWN_PAGES } from './pages.ts';
import { allKept, expect, keepAll, kept, test, type Page } from './test.ts';
import { page as html, smallSite } from '../fixtures/small-site.ts';
import type { SavedList } from '../../src/lib/offline.ts';
import { STEPS_TO_KEEP } from '../../src/lib/share.ts';

test.use({ serviceWorkers: 'allow' });
const outside = (context: BrowserContext, own = 'http://localhost:4322/') => { const seen: string[] = []; context.on('request', (r) => { if (!r.url().startsWith(own) && !/^(data|blob):/.test(r.url())) seen.push(r.url()); }); return seen; };

test('after one visit, with no tap at all: the first lesson in two taps without internet, finished, kept after a refresh, in both languages', async ({ page, context }) => {
  test.setTimeout(60_000);
  const seen = outside(context); await pretendVoices(page); await page.goto('./');
  await expect.poll(() => allKept(page), { timeout: 40_000 }).toBe(true);
  await context.setOffline(true); await page.goto('./');
  await page.locator('[data-main]').tap(); await page.locator('[data-animal=mor] a').tap();
  await expect(card(page)).toHaveAttribute('data-game', '1'); await card(page).locator('[data-show-me]').tap(); await finishLesson(page);
  await page.reload(); expect((await saved(page, 'mor')).done).toEqual(['ga']);
  await page.goto('./'); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/lesson/ma/');
  await page.locator('[data-switch]').tap(); await expect(page).toHaveURL(/\/en\/$/); await page.locator('[data-main]').tap(); await expect(page).toHaveURL(/\/en\/lesson\/ma\/$/); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(seen).toEqual([]); expect(await context.cookies()).toEqual([]);
});

test('without internet the village is there in every window: phone upright, phone on its side, tablet', async ({ page, context }) => {
  test.setTimeout(60_000); await page.goto('./'); await expect.poll(() => allKept(page), { timeout: 40_000 }).toBe(true); await context.setOffline(true);
  for (const [width, height] of [[360, 740], [844, 390], [600, 960], [800, 1280]] as const) {
    await page.setViewportSize({ width, height }); await page.goto('./'); const wide = await page.locator('.still img').evaluate(async (i: HTMLImageElement) => { await i.decode().catch(() => {}); return i.naturalWidth; }); expect(wide, `${width} x ${height}`).toBeGreaterThan(500);
  }
});

for (const part of [0, 1, 2, 3]) test(`every page of ours without internet: it opens, with every picture, speaker and Help, the other language is there too, no error, no cookies, no other website (${part + 1} of 4)`, async ({ page, context }) => {
  test.setTimeout(90_000);
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga', 'ma', 'na'], traces: {} });
  await keepAll(context, 'http://localhost:4322/'); await context.setOffline(true);
  const seen = outside(context), errors: string[] = []; page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`)); page.on('requestfailed', (r) => errors.push(`${page.url()}: ${r.url()}`));
  for (const p of OWN_PAGES.filter((_, n) => n % 4 === part)) {
    const res = await page.goto(p); if (res?.status() !== 200) errors.push(`${p}: ${res?.status()}`);
    if (!p.endsWith('offline/') && await page.locator('.off').count()) errors.push(`${p}: is not saved`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src)); if (broken.length) errors.push(`${p}: ${broken}`);
    const other = (await page.locator('[data-switch]').getAttribute('href'))!.slice(1); if (!OWN_PAGES.includes(other) || other.startsWith('en/') === p.startsWith('en/')) errors.push(`${p}: the language switch goes to ${other}`);
    await page.waitForTimeout(60); errors.push(...(await problemsOn(page, p)));
  }
  expect(errors).toEqual([]); expect(seen).toEqual([]); expect(await context.cookies()).toEqual([]);
});

test('without internet: outside links and WhatsApp are hidden, an app says "open it from your phone", and a page that needs the internet says so kindly', async ({ page, context }) => {
  await page.clock.setFixedTime('2026-12-24T10:00:00+05:30'); await pretendVoices(page); await keepAll(context, 'http://localhost:4322/'); await page.goto('stage/1/');
  await expect(page.locator('[data-link]:visible')).not.toHaveCount(0); await context.setOffline(true); await page.goto('stage/1/');
  await expect(page.locator('[data-link]:visible')).toHaveCount(1); await expect(page.locator('[data-link=read-along-by-google-app] [data-phone-note]')).toBeVisible();
  await page.goto('parents/'); await expect(page.locator('[data-share]')).toBeHidden(); await expect(page.locator('[data-link]:visible')).toHaveCount(0); await expect(page.locator('a[href^="tel:"]:visible')).toHaveCount(4); await expect(page.locator('[data-saved=saved]')).toBeVisible();
  await page.goto('go/scratch/'); await expect(page.locator('h1')).toHaveText('હમણાં ઇન્ટરનેટ નથી'); await expect(page).toHaveURL(/go\/scratch\/$/);
  await page.goto('en/go/scratch/'); await expect(page.locator('h1')).toHaveText('No internet right now');
  await context.setOffline(false); await page.locator('[data-again]').click(); await expect(page.locator('h1')).not.toHaveText('No internet right now'); await expect(page.locator('[data-link=scratch]')).toBeVisible();
  await page.goto('lesson/ga'); await expect(page.locator('.cards')).toBeVisible(); // typed without the last line
});

test('a recording that is not on the phone yet: the phone says it with its own voice', async ({ page, context }) => {
  await pretendVoices(page); await keepAll(context, 'http://localhost:4322/'); await context.setOffline(true); await page.goto('help/');
  await page.locator('main [data-say]').first().evaluate((b) => b.setAttribute('data-say', '[["x","નમસ્તે","gu","/audio/gu/not-here.m4a"]]')); await page.locator('main [data-say]').first().click();
  await expect.poll(async () => (await said(page)).map((s) => s.text)).toEqual(['નમસ્તે']); await expect(page.locator('main [data-say].on')).toHaveCount(0);
});

test('a phone without a Gujarati voice: without internet a speaker shows only when its recording is on the phone', async ({ page, context }) => {
  await pretendVoices(page, 'none'); await page.goto('help/'); const say = page.locator('main [data-say]');
  await say.evaluateAll((bs) => bs.forEach((b, n) => b.setAttribute('data-say', JSON.stringify([['x', 'નમસ્તે', 'gu', `/audio/gu/r${n}.m4a`]]))));
  await page.evaluate(async () => { await (await caches.open('palana:/:1')).put('/audio/gu/r1.m4a?v=1', new Response('x')); await (await caches.open('palana:/other/:1')).put('/audio/gu/r2.m4a?v=1', new Response('x')); });
  await context.setOffline(true); await expect(say.nth(1)).toBeVisible(); await expect(page.locator('main [data-say]:visible')).toHaveCount(1);
  await context.setOffline(false); await expect(say.nth(0)).toBeVisible(); await expect(say.nth(2)).toBeVisible();
});

test('the Parents page says how it really is: data saver, voices that still come, a full phone', async ({ page }) => {
  await pretendVoices(page); const only = async (name: string) => { await expect(page.locator(`[data-saved=${name}]`)).toBeVisible(); await expect(page.locator('[data-saved]:visible')).toHaveCount(1); };
  // A pretend service worker that answers what the test wants.
  await page.addInitScript(() => { const w = window as unknown as { __state: object }; w.__state = JSON.parse(sessionStorage.getItem('state')!); const sw = { postMessage: (_: unknown, ports?: MessagePort[]) => ports?.[0].postMessage(w.__state) }; Object.defineProperty(navigator, 'serviceWorker', { value: { register: async () => ({}), ready: Promise.resolve({ active: sw }) } }); if (sessionStorage.getItem('saver')) Object.defineProperty(navigator, 'connection', { value: { saveData: true } }); });
  await page.goto('help/');
  for (const [state, saver, name] of [[{ have: 3, all: 9, sound: 0, full: false }, '', 'busy'], [{ have: 3, all: 9, sound: 0, full: false }, '1', 'little'], [{ have: 9, all: 9, sound: 0, full: false }, '', 'saved'], [{ have: 9, all: 9, sound: 5, full: false }, '', 'voices'], [{ have: 3, all: 9, sound: 5, full: true }, '', 'none'], [{ have: 0, all: 0, sound: 0, full: false }, '', 'busy']] as const) {
    await page.evaluate(([s, v]) => { sessionStorage.setItem('state', JSON.stringify(s)); sessionStorage.setItem('saver', v); }, [state, saver] as const); await page.goto('parents/'); await only(name);
  }
});

test('nothing about an outside link is saved: not the page before it, not the link results, not the check desk', async ({ page, context }) => {
  await keepAll(context, 'http://localhost:4322/'); await page.goto('help/');
  const paths = await page.evaluate(async () => { const out: string[] = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) out.push(decodeURI(new URL(r.url).pathname)); return out; });
  expect(paths.length).toBeGreaterThan(600); expect(paths.filter((p) => /\/go\/|\/check\/|status\.json/.test(p))).toEqual([]);
  const list = JSON.parse(readFileSync('site-for-tests/offline.json', 'utf8')) as SavedList;
  expect(paths.filter((p) => !p.startsWith('/~')).sort()).toEqual([list.shared, list.gu, list.en].flatMap((g) => Object.keys(g)).map((p) => `/${p}`).sort());
});

test('the Parents page: how to put the kite on the screen, one tap when the browser offers it, and nothing ever asks by itself', async ({ page }) => {
  await pretendVoices(page);
  const offer = () => page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); Object.assign(e, { prompt: async () => { (window as unknown as { __asked: number }).__asked = 1; } }); dispatchEvent(e); return e.defaultPrevented; });
  await page.goto('./'); expect(await offer(), 'the browser must not ask by itself').toBe(true);
  await page.goto('parents/'); await expect(page.locator('[data-put=steps] li')).toHaveCount(STEPS_TO_KEEP.length); await expect(page.locator('[data-put=steps]')).toBeVisible(); await expect(page.locator('[data-put=button]')).toBeHidden();
  expect(await offer()).toBe(true); await expect(page.locator('[data-put=button]')).toBeVisible(); await expect(page.locator('[data-put=steps]')).toBeHidden();
  expect(await page.evaluate(() => (window as unknown as { __asked?: number }).__asked)).toBeUndefined(); await page.locator('[data-put-now]').click(); expect(await page.evaluate(() => (window as unknown as { __asked?: number }).__asked)).toBe(1);
  await page.evaluate(() => dispatchEvent(new Event('appinstalled'))); await expect(page.locator('[data-put=there]')).toBeVisible(); await expect(page.locator('[data-put]:visible')).toHaveCount(1);
  await expect(page.locator('[data-saved=busy]')).toBeVisible(); await expect(page.locator('[data-saved=saved]')).toBeVisible({ timeout: 25_000 }); await expect(page.locator('[data-saved]:visible')).toHaveCount(1);
});

test.describe('a small site that changes', () => {
  const BASIC = { 'index.html': html('Home 1', undefined, '<a href="a/">a</a>'), 'a/index.html': html('Lesson 1'), 'offline/index.html': html('No internet'), 'en/index.html': html('Home en 1'), 'en/offline/index.html': html('No internet en'), 'go/x/index.html': html('Outside'), 'look.css': 'h1{color:red}' };
  const save = (page: Page, first: string[] = []) => page.evaluate(async (f) => { await navigator.serviceWorker.register('/palanalearns/sw.js', { scope: '/palanalearns/' }); (await navigator.serviceWorker.ready).active!.postMessage({ save: 'gu', first: f }); }, first);
  const words = (page: Page) => page.locator('h1').textContent();
  /** The browser stops a service worker that has nothing to do. The next visit then starts a new one, which reads everything from the phone again. */
  const nap = async (context: BrowserContext, page: Page) => { const cdp = await context.newCDPSession(page); await cdp.send('ServiceWorker.enable'); await cdp.send('ServiceWorker.stopAllWorkers'); await cdp.detach(); };
  const inBox = (page: Page) => page.evaluate(async () => { const out: string[] = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) out.push(`${n} ${new URL(r.url).pathname}${new URL(r.url).search}`); return out; });

  /** The whole new version is on the phone: its own list is exactly the one that the server has now, and nothing waits any more. "Nothing waits" alone is also true before the phone has started. */
  const upToDate = (page: Page) => page.evaluate(async () => { const c = await caches.open('palana:/palanalearns/:1'), now = await (await c.match('/palanalearns/~now'))?.text(); return !(await c.match('/palanalearns/~next')) && now === JSON.stringify(await (await fetch('/palanalearns/offline.json', { cache: 'no-store' })).json()); });

  test('a new version: with internet a changed page is new at once. Without internet the old page still works, until the new one is on the phone', async ({ page, context }) => {
    const site = await smallSite({ ...BASIC, 'gone/index.html': html('Taken away later'), 'same/index.html': html('Same') });
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      // The new version comes, but one page cannot be saved yet. The server already sends it, a little different from the list.
      site.put({ 'index.html': html('Home 2'), 'a/index.html': html('Lesson 2'), 'look.css': 'h1{color:blue}' }, ['gone/index.html']); site.wrong.set('a/index.html', html('Lesson 2 '));
      await nap(context, page); await page.goto(site.address); await save(page); await expect.poll(async () => { await page.goto(site.address); return words(page); }).toBe('Home 2');
      expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).color)).toMatch(/rgb/); await page.goto(`${site.address}a/`); expect(await words(page)).toBe('Lesson 2 ');
      expect((await page.goto(`${site.address}gone/`))!.status(), 'a lesson that was taken away').toBe(404); site.asked.length = 0; await page.goto(`${site.address}same/`); expect(await words(page)).toBe('Same'); expect(site.asked, 'a page that did not change comes from the phone').toEqual([]);
      await context.setOffline(true); await page.goto(`${site.address}a/`); expect(await words(page)).toBe('Lesson 1'); expect(await allKept(page), 'every page is still there').toBe(true); await context.setOffline(false);
      site.wrong.clear(); await nap(context, page); await page.goto(site.address); await save(page); await expect.poll(() => upToDate(page)).toBe(true);
      await context.setOffline(true); await page.goto(`${site.address}a/`); expect(await words(page)).toBe('Lesson 2'); expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(0, 0, 255)'); await page.goto(`${site.address}gone/`); expect(await words(page)).toBe('No internet');
      await context.setOffline(false); site.put({ 'index.html': html('Home 3') }); await nap(context, page); await page.goto(site.address); await save(page); await expect.poll(async () => { await page.goto(site.address); return words(page); }).toBe('Home 3');
      await expect.poll(async () => (await inBox(page)).filter((k) => /\/palanalearns\/\?v=/.test(k)).length, { message: 'only this version and the one before stay' }).toBe(2);
    } finally { await site.close(); }
  });

  test('a server in trouble, or the sign-in page of a public Wi-Fi: a changed page opens from the phone', async ({ page, context }) => {
    const site = await smallSite(BASIC);
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      site.put({ 'a/index.html': html('Lesson 2') }); site.wrong.set('a/index.html', 'x'); await nap(context, page); await page.goto(site.address); await save(page); await expect.poll(async () => (await inBox(page)).some((k) => k.endsWith('~next'))).toBe(true); await page.waitForTimeout(300);
      for (const code of [503, 302]) { site.answer(code); await page.goto(`${site.address}a/`); expect(await words(page), `${code}`).toBe('Lesson 1'); }
    } finally { await site.close(); }
  });

  test('a page is saved only when its code is there, so it never opens without its buttons', async ({ page, context }) => {
    const site = await smallSite(BASIC);
    try {
      site.wrong.set('look.css', 'half'); await page.goto(site.address); await save(page, ['a/']); await page.waitForTimeout(600);
      expect((await inBox(page)).filter((k) => k.includes('?v='))).toEqual([]); site.wrong.clear(); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      await context.setOffline(true); await page.goto(`${site.address}a/`); expect(await page.locator('h1').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(255, 0, 0)');
    } finally { await site.close(); }
  });

  test('a phone that is almost full: the new version still comes, page by page, and nothing is lost', async ({ page, context }) => {
    test.setTimeout(60_000);
    const big = (n: number, v: number) => html(`Page ${n} version ${v}`, undefined, `<i hidden>${String.fromCharCode(97 + n).repeat(400_000)}${v}</i>`), version = (v: number) => Object.fromEntries(Array.from({ length: 12 }, (_, n) => [`p${n}/index.html`, big(n, v)]));
    const site = await smallSite({ ...BASIC, ...version(1) });
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      const cdp = await context.newCDPSession(page), used = await page.evaluate(async () => (await navigator.storage.estimate()).usage!);
      await cdp.send('Storage.overrideQuotaForOrigin', { origin: site.root, quotaSize: Math.round(used + 1_000_000) });
      site.put(version(2)); await nap(context, page); await page.goto(site.address); await save(page);
      await expect.poll(async () => { await save(page); return upToDate(page); }, { timeout: 30_000, intervals: [1000] }).toBe(true);
      await context.setOffline(true); for (const n of [0, 5, 11]) { await page.goto(`${site.address}p${n}/`); expect(await words(page)).toBe(`Page ${n} version 2`); } expect(await allKept(page)).toBe(true);
    } finally { await site.close(); }
  });

  test('a weekly link check changes only the day in a page, so nobody loads the pages again', async ({ page, context }) => {
    const site = await smallSite(BASIC);
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      site.put(Object.fromEntries(Object.entries(BASIC).map(([f, b]) => [f, b.replace('2026-12-23', '2026-12-30')]))); await nap(context, page); await page.goto(site.address); site.asked.length = 0; await save(page); await page.waitForTimeout(700);
      expect(site.asked.filter((p) => !p.endsWith('/sw.js'))).toEqual(['/palanalearns/offline.json']);
    } finally { await site.close(); }
  });

  test('half saved: what is there opens without internet, the rest says so kindly, and the next visit goes on from there', async ({ page, context }) => {
    const site = await smallSite({ ...BASIC, 'b/index.html': html('Lesson b') });
    try {
      site.wrong.set('b/index.html', 'something else'); await page.goto(site.address); await save(page, ['a/']); await expect.poll(async () => (await kept(page))?.have).toBe(6);
      expect(await allKept(page)).toBe(false); await context.setOffline(true);
      await page.goto(`${site.address}a/`); expect(await words(page)).toBe('Lesson 1'); await page.goto(`${site.address}b/`); expect(await words(page)).toBe('No internet'); await page.goto(`${site.address}en/b/`); expect(await words(page)).toBe('No internet en');
      await context.setOffline(false); site.wrong.clear(); await page.goto(site.address); site.asked.length = 0; await save(page); await expect.poll(() => allKept(page)).toBe(true); expect(site.asked.filter((p) => !/sw\.js|offline\.json/.test(p))).toEqual(['/palanalearns/b/']);
    } finally { await site.close(); }
  });

  test('a very slow internet: a saved page opens at once, and a page that has changed after four seconds', async ({ page, context }) => {
    const site = await smallSite({ ...BASIC, 'b/index.html': html('Lesson b') });
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      site.put({ 'a/index.html': html('Lesson 2') }); site.wrong.set('a/index.html', 'x'); await nap(context, page); await page.goto(site.address); await save(page); await expect.poll(async () => (await inBox(page)).some((k) => k.endsWith('~next'))).toBe(true); await page.waitForTimeout(300);
      site.slow(12_000); let start = Date.now(); await page.goto(`${site.address}b/`); expect(await words(page)).toBe('Lesson b'); expect(Date.now() - start).toBeLessThan(2000);
      start = Date.now(); await page.goto(`${site.address}a/`); expect(await words(page)).toBe('Lesson 1'); const took = Date.now() - start; expect(took).toBeGreaterThan(3500); expect(took).toBeLessThan(9000);
    } finally { await site.close(); }
  });

  test('other projects on the same address: their pages and their saved things are never touched', async ({ page }) => {
    const site = await smallSite(BASIC);
    try {
      await page.goto(`${site.root}/other/`); await page.evaluate(async () => { for (const n of ['theirs', 'palana:/other/:1', 'palana:/palanalearns/:0']) await (await caches.open(n)).put('/other/x', new Response('x')); localStorage.setItem('theirs', '1'); });
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      expect((await page.evaluate(() => caches.keys())).sort()).toEqual(['palana:/other/:1', 'palana:/palanalearns/:1', 'theirs']);
      expect((await inBox(page)).filter((k) => k.startsWith('palana:/palanalearns/') && !k.includes(' /palanalearns/'))).toEqual([]);
      await page.goto(`${site.root}/other/`); expect(await words(page)).toBe('Another project'); expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
    } finally { await site.close(); }
  });

  test('recordings: at most about 3 MB a day, and a part of a recording can be played without internet', async ({ page, context }) => {
    const sound = (n: number) => Buffer.alloc(900_000, n), files = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => [`audio/gu/s${n}.m4a`, sound(n)]));
    const site = await smallSite({ ...BASIC, ...files });
    try {
      await page.goto(site.address); await save(page); await expect.poll(() => allKept(page)).toBe(true);
      const sounds = async () => (await inBox(page)).filter((k) => k.includes('/audio/')).length;
      await expect.poll(sounds).toBeGreaterThanOrEqual(4); await page.waitForTimeout(500); const day1 = await sounds(); expect(day1).toBeLessThanOrEqual(10);
      await nap(context, page); await page.goto(site.address); await save(page); await page.waitForTimeout(500); expect(await sounds(), 'the same day: no more').toBe(day1);
      await context.setOffline(true); const have = (await inBox(page)).find((k) => k.includes('/audio/'))!.match(/\/palanalearns\/audio\/gu\/s(\d+)\.m4a/)!;
      expect(await page.evaluate(async (u) => { const r = await fetch(u, { headers: { range: 'bytes=10-19' } }); return [r.status, r.headers.get('content-range'), (await r.arrayBuffer()).byteLength]; }, have[0])).toEqual([206, 'bytes 10-19/900000', 10]);
    } finally { await site.close(); }
  });

  test('data saver: only a little every day', async ({ page, context }) => {
    // Bytes that cannot be packed smaller.
    let x = 1; const noise = (n: number) => { let s = ''; while (s.length < n) { x = (x * 48271) % 2147483647; s += x.toString(36); } return s; };
    const site = await smallSite({ ...BASIC, ...Object.fromEntries(Array.from({ length: 14 }, (_, n) => [`p${n}/index.html`, html(`Page ${n}`, undefined, `<i hidden>${noise(110_000)}</i>`)])) });
    try {
      const wait = context.waitForEvent('serviceworker'); await page.goto(site.address); await page.evaluate(() => navigator.serviceWorker.register('/palanalearns/sw.js', { scope: '/palanalearns/' }));
      const worker = await wait; await worker.evaluate(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }); });
      await save(page); await page.waitForTimeout(1500); const some = (await kept(page))!; expect(some.have).toBeGreaterThan(6); expect(some.have).toBeLessThan(some.all - 2);
      await save(page); await page.waitForTimeout(700); expect((await kept(page))!.have, 'the same day: no more').toBe(some.have);
    } finally { await site.close(); }
  });

  test('a phone that cannot save anything still shows every page, and the Parents page says so', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(navigator.serviceWorker, 'register', { value: () => Promise.reject(new Error('no')) }); });
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
    await pretendVoices(page); await page.goto('http://localhost:4322/parents/'); await expect(page.locator('[data-saved=none]')).toBeVisible(); await expect(page.locator('[data-saved]:visible')).toHaveCount(1); expect(errors).toEqual([]);
  });
});
