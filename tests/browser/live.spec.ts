// The live site itself, built with pretend approvals: what a child will get after the launch.
import type { BrowserContext, Page } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { card, finishLesson, pretendVoices, remember, saved } from './helpers.ts';
import { allKept, expect, test } from './test.ts';

const HERE = 'http://localhost:4323/';
const PAGES = globSync('.live-browser/**/index.html').map((f) => f.replace(/^\.live-browser\//, '').replace(/index\.html$/, '')).sort();
/** The words that only the test site and its check desk may show, in both languages. */
const TEST_WORDS = ['gu', 'en'].flatMap((l) => Object.entries(JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8')) as Record<string, string>).filter(([k]) => k.startsWith('test.')).map(([, v]) => v));
/** Everything that goes to another website, every mistake, and every word that belongs to the test site. */
function watch(page: Page, context: BrowserContext) {
  const wrong: string[] = [];
  context.on('request', (r) => { if (!r.url().startsWith(HERE) && !/^(data|blob):/.test(r.url())) wrong.push(`${page.url()} contacts ${r.url()}`); });
  page.on('pageerror', (e) => wrong.push(`${page.url()}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(`${page.url()}: ${m.text()}`); });
  return wrong;
}

test('live site: two taps to the first lesson, finished, kept after a refresh, the other language, no cookies, no other website', async ({ page, context }) => {
  const wrong = watch(page, context); await pretendVoices(page); await page.goto('./');
  await page.locator('[data-main]').tap(); await page.locator('[data-animal=mor] a').tap();
  await expect(card(page)).toHaveAttribute('data-game', '1'); await card(page).locator('[data-show-me]').tap(); await finishLesson(page);
  await page.reload(); expect((await saved(page, 'mor')).done).toEqual(['ga']);
  await page.goto('./'); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/lesson/ma/');
  await page.locator('[data-switch]').tap(); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(wrong).toEqual([]); expect(await context.cookies()).toEqual([]);
});

for (const part of [0, 1, 2, 3]) test(`live site: every page opens, with no mistake, no cookies, no other website, no word of the test site (${part + 1} of 4)`, async ({ page, context }) => {
  test.setTimeout(120_000);
  const wrong = watch(page, context); await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga', 'ma', 'na'], traces: {} });
  expect(PAGES.length).toBeGreaterThan(300);
  for (const p of PAGES.filter((_, n) => n % 4 === part)) {
    const res = await page.goto(p); await page.waitForLoadState('networkidle');
    if (res?.status() !== 200) wrong.push(`${p}: ${res?.status()}`);
    wrong.push(...(await page.evaluate(([where, words]) => {
      const out: string[] = [];
      if (document.querySelector('.ribbon, .pending, meta[name=robots]')) out.push(`${where}: has a sign of the test site`);
      for (const w of [...words, 'TEST']) if (document.body.innerText.includes(w)) out.push(`${where}: has words of the test site: ${w}`);
      const help = document.querySelector('a[href$="help/"]'); if (!help && !/(^|\/)help\/$/.test(where)) out.push(`${where}: has no Help button`);
      for (const i of document.images) if (i.complete && !i.naturalWidth) out.push(`${where}: a picture is missing: ${i.src}`);
      return out;
    }, [p, TEST_WORDS] as const)));
  }
  expect(wrong).toEqual([]); expect(await context.cookies()).toEqual([]); expect(await page.evaluate(() => document.cookie)).toBe('');
});

test('live site: the check desk is not there, and an address that is not there shows our own kind page', async ({ page }) => {
  for (const p of ['check/', 'en/check/', 'nothing/here/']) { const res = await page.goto(p); expect(res?.status()).toBe(404); await expect(page.locator('.lost')).toBeVisible(); }
});

test.describe('live site, saved on the phone', () => {
  test.use({ serviceWorkers: 'allow' });
  test('live site: after one visit it works without internet, and nothing of the test site was saved', async ({ page, context }) => {
    test.setTimeout(60_000);
    await pretendVoices(page); await page.goto('./'); await expect.poll(() => allKept(page), { timeout: 40_000 }).toBe(true);
    await context.setOffline(true); await page.goto('./');
    await page.locator('[data-main]').tap(); await page.locator('[data-animal=hathi] a').tap(); await card(page).locator('[data-show-me]').tap(); await finishLesson(page);
    await page.goto('help/'); await expect(page.locator('a[href="tel:1098"]')).toBeVisible();
    expect(await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat().filter((u) => /check\/|\/go\//.test(u)))).toEqual([]);
  });
});
