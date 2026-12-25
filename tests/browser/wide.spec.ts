// Every page on a tablet and on a computer: it uses the room, stays easy to read, and keeps the rules for every button.
import { expect, test, type Page } from './test.ts';
import { problemsOn } from './controls.ts';
import { pretendVoices, remember } from './helpers.ts';
import { ALL_LESSONS } from '../../src/lib/path.ts';
import { CHILD_PAGES } from './pages.ts';

const child = { start: 'ga', done: [...ALL_LESSONS], traces: { ga: [[10, 10, 90, 90]] } };
const SIZES = [[820, 1180], [1366, 768], [1920, 1080]] as const;
test.use({ isMobile: false, hasTouch: false, viewport: { width: 1366, height: 768 } });
/** Pages with one short message in the middle, and pages to read from top to bottom. They need not fill the window. */
const NARROW = /^(en\/)?(offline|credits)\/$/;
/** The celebration is one picture, like Home, with a board on it. So here the picture has to fill the window. Where the board stands: party.spec.ts. */
const PICTURE = /^(en\/)?party\/$/;
const picture = (page: Page) => page.locator('[data-party] .still img').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => [r.left, r.right] as const));
const share = <T>(list: T[], n: number) => Array.from({ length: n }, (_, i) => list.filter((_, j) => j % n === i));
// Lessons have their own test (lessons-wide.spec.ts), and Home too (home-computer.spec.ts). One "go" page of each kind is enough: they are all made by the same file.
const go = ['storyweaver-gujarati-stories', 'kakko-song-krv-creations', 'matra-and-barakhadi-rasik-education', 'read-along-by-google-app'];
const LOOK = CHILD_PAGES.filter((p) => p !== '' && p !== 'en/' && !/lesson\//.test(p) && (!/go\//.test(p) || go.some((g) => p.includes(g))));

/** How far the content of the page reaches from left to right, and every text with too long lines. */
const layout = (page: Page) => page.evaluate(() => {
  const main = document.querySelector('main')!, seen = (e: Element) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  const boxes = [...main.querySelectorAll('a, button, p, h1, h2, h3, li, input, canvas, svg:not(.way-far, .way-road)')].filter((e) => seen(e) && !e.closest('.sr')).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
  const long = [...main.querySelectorAll('p, li, dd, h1, h2, h3')].filter((e) => seen(e) && !e.closest('.sr, svg')).flatMap((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const lines = new Set([...r.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 12))).size, letters = e.textContent!.replace(/\s+/g, ' ').trim().length;
    return lines > 1 && letters / lines > 85 ? [`${Math.round(letters / lines)} letters in a line: "${e.textContent!.trim().slice(0, 40)}"`] : [];
  });
  return { left: Math.min(...boxes.map((r) => r.left)), right: Math.max(...boxes.map((r) => r.right)), long };
});

share(LOOK, 8).forEach((pages, i) => test(`every page uses the room of a tablet and a computer (${i + 1} of 8) @online`, async ({ page }) => {
  test.setTimeout(60_000); await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = [];
  for (const p of pages) {
    await page.goto(p); await page.waitForTimeout(60);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height }); const where = `${p} at ${width}`; problems.push(...(await problemsOn(page, where, width)));
      const { left, right, long } = await layout(page); problems.push(...long.map((l) => `${where}: ${l}`));
      if (PICTURE.test(p)) { const seen = await picture(page); if (seen.length !== 1 || seen[0]![0] > 0 || seen[0]![1] < width) problems.push(`${where}: the picture does not fill the window (${JSON.stringify(seen)})`); continue; }
      const least = width < 1000 ? 560 : 800; if (!NARROW.test(p) && right - left < least) problems.push(`${where}: only ${Math.round(right - left)}px wide`);
      if (width >= 1000 && right - left > 1240) problems.push(`${where}: ${Math.round(right - left)}px wide, too far apart to look at`);
    }
  }
  expect(problems).toEqual([]);
}));

test('the top buttons stand at the same place on every page, and the name of the site leads Home', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child); const at = async () => page.locator('.top > .top-item:visible').evaluateAll((l) => l.slice(-3).map((e) => { const r = e.getBoundingClientRect(); return [r.right, r.top].map(Math.round); }));
  await page.goto('./'); const home = await at(); expect(home).toHaveLength(3);
  for (const p of ['explore/', 'stage/1/', 'lesson/ma/', 'help/', 'parents/', 'make/story/']) { await page.goto(p); expect(await at(), p).toEqual(home); await expect(page.locator('.brand'), p).toBeVisible(); }
  await page.locator('.brand').click(); await expect(page).toHaveURL('http://localhost:4322/');
  await page.setViewportSize({ width: 360, height: 740 }); await page.goto('help/'); await expect(page.locator('.brand')).toBeHidden();
});

test('the field lies at the very bottom of every page, also of a short one', async ({ page }) => {
  for (const [width, height] of [[360, 740], [1366, 768], [1920, 1080]] as const) for (const p of ['help/', 'offline/', 'animals/', 'parents/', 'nothing-here/']) {
    await page.setViewportSize({ width, height }); await page.goto(p);
    const b = await page.locator('.land').evaluate((e) => { const r = e.getBoundingClientRect(); return { bottom: Math.round(r.bottom + scrollY), page: document.documentElement.scrollHeight, w: Math.round(r.width), h: r.height, picture: getComputedStyle(e).backgroundImage }; });
    expect(b.bottom, `${p} ${width}`).toBe(b.page); expect(b.page).toBeGreaterThanOrEqual(height); expect(b.w).toBe(width); expect(b.h).toBeGreaterThan(90); expect(b.picture).toContain(width < 700 ? 'land-phone' : 'land-wide');
  }
});

test('each page has its own layout on a computer', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child); const at = (s: string) => page.locator(s).evaluateAll((l) => l.filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY }; }));
  const row = async (s: string) => { const b = await at(s); return b.filter((x) => Math.abs(x.top - b[0]!.top) < 4).length; };
  for (const [p, s, n] of [['explore/', 'main .tile', 4], ['animals/', '.animal-grid .tile', 4], ['love/', '[data-love]', 4], ['school/', '.numbers a', 6], ['help/', '.lines > li', 3], ['stage/1/', '.path a', 8]] as const) { await page.goto(p); expect(await row(s), p).toBeGreaterThanOrEqual(n); }
  // What the child makes stands beside what it can choose.
  for (const [p, work, choices] of [['make/story/', '.scene-box', '.choices'], ['make/kite-game/', '.stage-box', '.game .ask h2'], ['make/cricket/', '.board-box', '.runs'], ['poster/', '.sheet', '.tell .btn'], ['explore/stories/', '.ours', 'main .grid']] as const) {
    await page.goto(p); const [a, b] = [(await at(work))[0]!, (await at(choices))[0]!]; expect(a.right <= b.left || b.right <= a.left, `${p}: side by side`).toBe(true); expect(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), `${p}: at the same height`).toBeGreaterThan(30);
  }
  await page.goto('make/kite-game/?t=300'); await page.locator('[data-play]').click(); await expect(page.locator('[data-rule=wind]')).toBeVisible();
  const [game, rules] = [(await at('.stage-box'))[0]!, (await at('.sliders'))[0]!]; expect(game.right).toBeLessThanOrEqual(rules.left); expect(rules.top).toBeLessThan(game.bottom);
});
test('the road runs over one screen from left to right, near to far', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child);
  for (const [width, height] of [[1366, 768], [820, 1180], [1920, 1080], [2560, 1300]] as const) {
    await page.setViewportSize({ width, height }); await page.goto('road/');
    const road = await page.locator('.way-road path').first().boundingBox(); expect(road!.x, `${width}: the road comes from the edge`).toBeLessThanOrEqual(0); expect(road!.x + road!.width, `${width}: and goes on to the other edge`).toBeGreaterThanOrEqual(width);
    const b = await page.locator('.way .place').evaluateAll((l) => l.map((e) => { const r = e.querySelector('.place-word')!.getBoundingClientRect(), s = e.querySelector('.say')!.getBoundingClientRect(); return { n: +(e as HTMLElement).dataset.place!, x: r.left, low: s.bottom }; }));
    expect([...b].sort((p, q) => p.x - q.x).map((q) => q.n)).toEqual([4, 5, 6, 7, 8]); expect(Math.max(...b.map((q) => q.low))).toBeLessThan(height);
  }
});
