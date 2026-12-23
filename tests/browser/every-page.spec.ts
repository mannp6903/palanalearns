import { expect, test } from '@playwright/test';
import { pretendVoices, remember } from './helpers.ts';
import { CHILD_PAGES, PAGES } from './pages.ts';

const child = { start: 'ga', done: ['ga', 'ma', 'na'], traces: { ga: [[10, 10, 90, 90]] } };
// The pages are shared out over a few tests, so they run side by side.
const share = <T>(list: T[], n: number) => Array.from({ length: n }, (_, i) => list.filter((_, j) => j % n === i));

share(PAGES, 4).forEach((pages, i) => test(`no cookies and no other website, on every page (${i + 1} of 4)`, async ({ page, context }) => {
  const outside: string[] = [], errors: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4322\/|data:|blob:)/.test(r.url())) outside.push(`${page.url()} -> ${r.url()}`); });
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`); });
  await pretendVoices(page); await remember(page, 'mor', child);
  for (const p of pages) { await page.goto(p); await page.waitForLoadState('networkidle'); }
  expect(outside).toEqual([]); expect(errors).toEqual([]); expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
}));

share(CHILD_PAGES, 4).forEach((pages, i) => test(`buttons, text and Help, on every page (${i + 1} of 4)`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child);
  const problems: string[] = [];
  for (const p of pages) {
    await page.goto(p); await page.waitForTimeout(80);
    problems.push(...(await page.evaluate((path) => {
      const out: string[] = []; const seen = (e: Element) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
      const say = (e: Element) => (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30);
      const controls = [...document.querySelectorAll('a, button, input')].filter(seen);
      const boxes = controls.map((e) => ({ e, r: e.getBoundingClientRect() }));
      for (const { e, r } of boxes) {
        if (r.width < 47.99 || r.height < 47.99) out.push(`${path}: too small ${Math.round(r.width)}x${Math.round(r.height)} "${say(e)}"`);
        if (!say(e) && !(e as HTMLInputElement).labels?.length) out.push(`${path}: button without a name`);
        const answer = e.matches('.say, [data-option], [data-video], [data-shape], [data-colour], input, .path a, .numbers button');
        if (!answer && !e.querySelector('svg, img')) out.push(`${path}: no picture "${say(e)}"`);
        if (!answer && !(e as HTMLElement).innerText.trim()) out.push(`${path}: no word "${say(e)}"`);
      }
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const [x, y] = [boxes[a], boxes[b]]; if (x.e.contains(y.e) || y.e.contains(x.e) || x.e.closest('.kite-place') || y.e.closest('.kite-place')) continue;
        if (Math.min(x.r.right, y.r.right) - Math.max(x.r.left, y.r.left) > 1 && Math.min(x.r.bottom, y.r.bottom) - Math.max(x.r.top, y.r.top) > 1) out.push(`${path}: "${say(x.e)}" covers "${say(y.e)}"`);
      }
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement!; if (n.textContent!.trim() && seen(e) && !e.closest('.sr, script, style, svg') && parseFloat(getComputedStyle(e).fontSize) < 18) out.push(`${path}: small text "${n.textContent!.trim().slice(0, 20)}"`); }
      if (document.documentElement.scrollWidth > 360) out.push(`${path}: wider than the phone (${document.documentElement.scrollWidth})`);
      if (!document.querySelector('.top a[href$="/help/"]')) out.push(`${path}: no Help button`);
      if (!document.querySelector('[data-switch]')) out.push(`${path}: no language switch`);
      if (document.querySelectorAll('h1').length !== 1) out.push(`${path}: needs exactly one main heading`);
      // Every button is read aloud: its own speaker beside it, or the shared "Listen" button.
      for (const { e } of boxes) if (!e.matches('.say, [data-read-all], input') && !e.matches('[data-read], [data-option], [data-meet], [data-video], .path a, [data-shape], [data-colour], [data-open]') && !e.closest('.tile, .foot-row, .ask, .kite-place, .project, .again, .lines li, .stage-box, dialog, .lost')) out.push(`${path}: no speaker for "${say(e)}"`);
      return out;
    }, p)));
  }
  expect(problems).toEqual([]);
}));

share(CHILD_PAGES.filter((p) => !p.startsWith('en/')), 3).forEach((pages, i) => test(`the language switch works on every page, both ways (${i + 1} of 3)`, async ({ page }) => {
  await remember(page, 'mor', child);
  for (const p of pages) {
    await page.goto(p); await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
    await page.locator('[data-switch]').click(); await expect(page).toHaveURL(`http://localhost:4322/en/${p}`); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('[data-switch]').click(); await expect(page).toHaveURL(`http://localhost:4322/${p}`); await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
  }
}));

test('Home remembers English', async ({ page }) => {
  await page.goto('./'); await page.locator('[data-switch]').click(); await expect(page).toHaveURL(/\/en\/$/);
  await page.goto('./'); await expect(page).toHaveURL(/\/en\/$/);
  await page.locator('[data-switch]').click(); await expect(page).toHaveURL('http://localhost:4322/');
});

test('Help has the right numbers in both languages, and 1930 is on the Parents page', async ({ page }) => {
  for (const l of ['', 'en/']) {
    await page.goto(`${l}help/`); expect(await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual(['tel:1098', 'tel:112', 'tel:14416']);
    await page.goto(`${l}parents/`); expect(await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual(['tel:1098', 'tel:112', 'tel:14416', 'tel:1930']);
  }
});

test('speakers show when there is sound', async ({ page }) => { await pretendVoices(page); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(5); await expect(page.locator('[data-read-all]')).toBeVisible(); });
test('speakers hide when the phone has no voice at all', async ({ page }) => { await pretendVoices(page, 'none'); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(0); await expect(page.locator('[data-read-all]')).toBeHidden(); });
test('an English voice never reads Gujarati, and the word is shown instead', async ({ page }) => {
  await pretendVoices(page, 'english'); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(0);
  await page.goto('en/help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(5);
  await page.addInitScript(() => localStorage.setItem('palana:last', 'mor')); await page.goto('lesson/ga/');
  await expect(page.locator('.card:not([hidden]) .only-silent')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __said: { text: string }[] }).__said.filter((s) => /[\u0A80-\u0AFF]/.test(s.text)))).toEqual([]);
});
test('"Listen" reads the top buttons one by one', async ({ page }) => {
  await pretendVoices(page); await page.goto('help/'); await page.locator('[data-read-all]').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: { text: string; lang: string }[] }).__said.map((s) => `${s.lang} ${s.text}`))).toEqual(['gu-IN ઘર', 'en-US English', 'gu-IN મદદ']);
});
test('nothing speaks or plays before a tap', async ({ page }) => { await pretendVoices(page); await page.goto('./'); await page.waitForTimeout(400); expect(await page.evaluate(() => (window as unknown as { __said: unknown[] }).__said.length)).toBe(0); });

test.describe('reduce motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('things appear without moving', async ({ page }) => {
    await remember(page, 'mor', child);
    for (const p of ['./', 'lesson/ja/']) { await page.goto(p); expect(await page.evaluate(() => document.getAnimations().length)).toBe(0); }
  });
});
