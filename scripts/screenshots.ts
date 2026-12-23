// Takes a picture of every page at 360px, in both languages.  node scripts/screenshots.ts [folder] [address]
import { chromium, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ALL_LESSONS, paint, pretendVoices, remember } from '../tests/browser/helpers.ts';

const out = process.argv[2] ?? '.shots';
const site = process.argv[3] ?? 'http://localhost:4321/';
mkdirSync(out, { recursive: true });
const child = (done: string[], more = {}) => ({ start: 'ga', done, traces: {}, ...more });
type Shot = { name: string; path: string; record?: object; act?: (p: Page) => Promise<void>; whole?: boolean };
const next = async (p: Page, n: number) => { for (let i = 0; i < n; i++) await p.locator('[data-next]').click(); };
const wave = (seed: number) => [Array.from({ length: 60 }, (_, i) => (i % 2 ? 8 + (i / 60) * 86 : (Math.floor(i / 2) % 2 ? 92 : 8) + seed))];
const shots: Shot[] = [
  { name: '01-home-first', path: '' },
  { name: '02-home-known', path: '', record: child(['ga', 'ma']) },
  { name: '03-home-easier', path: '', record: { start: 'words-1', done: ['words-1'], traces: {}, easier: true } },
  { name: '04-animals', path: 'animals/', record: child(['ga']) },
  { name: '05-game-hear', path: 'lesson/ga/' },
  { name: '06-game-word', path: 'lesson/ga/', act: async (p) => { for (let i = 0; i < 2; i++) { await p.locator('.card:not([hidden]) [data-right]').click(); await p.waitForTimeout(800); } } },
  { name: '07-game-line', path: 'lesson/ga/', act: async (p) => { for (let i = 0; i < 3; i++) { await p.locator('.card:not([hidden]) [data-right]').click(); await p.waitForTimeout(800); } } },
  { name: '08-meet', path: 'lesson/ma/', record: child(['ga']) },
  { name: '09-see', path: 'lesson/ma/', record: child(['ga']), act: (p) => next(p, 1) },
  { name: '10-trace', path: 'lesson/ma/', record: child(['ga']), act: async (p) => { await next(p, 2); await paint(p, 0.55); } },
  { name: '11-find-miss', path: 'lesson/ma/', record: child(['ga']), act: async (p) => { await next(p, 3); await p.locator('.card:not([hidden]) [data-option]:not([data-right])').first().click(); } },
  { name: '12-choose-right', path: 'lesson/ma/', record: child(['ga']), act: async (p) => { await next(p, 4); await p.locator('.card:not([hidden]) [data-right]').click(); } },
  { name: '13-say', path: 'lesson/ma/', record: child(['ga']), act: (p) => next(p, 5) },
  { name: '14-surprise', path: 'lesson/ma/', record: child(['ga']), act: async (p) => { await next(p, 6); await p.waitForTimeout(2200); } },
  { name: '15-read', path: 'lesson/words-2/', record: child(ALL_LESSONS.slice(0, 9)) },
  { name: '16-memory', path: 'lesson/words-2/', record: child(ALL_LESSONS.slice(0, 9)), act: async (p) => { await next(p, 2); await p.locator('.card:not([hidden]) [data-reveal]').click(); } },
  { name: '17-stage', path: 'stage/1/', record: child(ALL_LESSONS.slice(0, 6), { traces: Object.fromEntries(['ga', 'ma', 'na', 'ja', 'va'].map((l, i) => [l, wave(i)])) }), whole: true },
  { name: '18-make', path: 'make/' },
  { name: '19-kite-play', path: 'make/kite-game/?t=900' },
  { name: '20-kite-change', path: 'make/kite-game/?t=300', act: async (p) => { await p.locator('[data-play]').click(); await p.waitForTimeout(700); }, whole: true },
  { name: '21-kite-predict', path: 'make/kite-game/?t=300', act: async (p) => { await p.locator('[data-play]').click(); await p.waitForTimeout(700); await p.locator('[data-next]').click(); }, whole: true },
  { name: '22-kite-mine', path: 'make/kite-game/?t=300', act: async (p) => { await p.locator('[data-play]').click(); await p.waitForTimeout(700); await p.locator('[data-next]').click(); await p.locator('[data-guess=fall]').click(); await p.waitForTimeout(700); await p.locator('[data-next]').click(); }, whole: true },
  { name: '23-kite-show', path: 'make/kite-game/?t=300', act: async (p) => { await p.locator('[data-play]').click(); await p.waitForTimeout(700); await p.locator('[data-next]').click(); await p.locator('[data-guess=fall]').click(); await p.waitForTimeout(700); await p.locator('[data-next]').click(); await p.locator('[data-next]').click(); }, whole: true },
  { name: '24-go-site', path: 'go/storyweaver-gujarati-stories/', whole: true },
  { name: '25-go-video', path: 'go/kakko-song-krv-creations/', whole: true },
  { name: '26-go-playlist', path: 'go/matra-and-barakhadi-rasik-education/', whole: true },
  { name: '27-go-app', path: 'go/read-along-by-google-app/', whole: true },
  { name: '28-help', path: 'help/', whole: true },
  { name: '29-parents', path: 'parents/', whole: true },
  { name: '30-check', path: 'check/' },
  { name: '31-lost', path: 'nothing-here/' },
  { name: '32-day-done', path: 'lesson/ma/', record: child(['ga'], { day: { d: new Date().toLocaleDateString('en-CA'), s: 1000, told: false } }), act: async (p) => { await next(p, 6); await p.waitForTimeout(300); } },
  { name: '33-start-again', path: 'animals/', record: child(['ga']), act: async (p) => { await p.locator('[data-ask]').click(); } },
  { name: '34-made-empty', path: 'stage/1/#made', record: child(ALL_LESSONS), act: async (p) => { await p.locator('#made').scrollIntoViewIfNeeded(); } },
  { name: '35-links-offline', path: 'stage/1/', record: child(['ga']), act: async (p) => { await p.context().setOffline(true); await p.locator('[data-links]').scrollIntoViewIfNeeded(); } },
  { name: '36-go-offline', path: 'go/storyweaver-gujarati-stories/', act: async (p) => { await p.context().setOffline(true); } },
];
const browser = await chromium.launch();
const jobs = shots.flatMap((s) => (['gu', 'en'] as const).filter((l) => l === 'gu' || s.name !== '31-lost').map((lang) => ({ ...s, lang })));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await pretendVoices(page);
    if (j.record) await remember(page, 'mor', j.record);
    await page.goto(site + (j.lang === 'en' ? 'en/' : '') + j.path);
    await page.waitForTimeout(500);
    await j.act?.(page);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${out}/${j.name}-${j.lang}.png`, fullPage: j.whole });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    if (wide > 360) console.log(`TOO WIDE ${j.name}-${j.lang}: ${wide}px`);
    await context.close();
  }
}));
await browser.close();
console.log(`Pictures are in ${out}/`);
