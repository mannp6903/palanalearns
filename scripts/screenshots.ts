// Takes a picture of every page at 360px, in both languages, and of every kind of page and lesson card on a computer (W-) and a tablet (T-).  node scripts/screenshots.ts [folder] [address] [only names with this text]
import { chromium, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { ALL_LESSONS, ALL_LETTERS, stageOf } from '../src/lib/path.ts';
import { lesson } from '../src/lessons/children/index.ts';
import { DRAW_3D, paint, playGame, pretendVoices, remember, teach } from '../tests/browser/helpers.ts';

const out = process.argv[2] ?? '.shots';
const site = process.argv[3] ?? 'http://localhost:4321/';
const only = new RegExp(process.argv[4] ?? '');
let missed = 0;
mkdirSync(out, { recursive: true });
const child = (done: readonly string[], more = {}) => ({ start: 'ga', done, traces: {}, ...more });
type Shot = { name: string; path: string; record?: object; act?: (p: Page) => Promise<void>; whole?: boolean; /** Another window than the phone. */ size?: [w: number, h: number]; /** One of the bigger copies: only in Gujarati. */ big?: true };
const next = async (p: Page, n: number) => { for (let i = 0; i < n; i++) await p.locator('[data-next]').click(); };
const wave = (seed: number) => [Array.from({ length: 60 }, (_, i) => (i % 2 ? 8 + (i / 60) * 86 : (Math.floor(i / 2) % 2 ? 92 : 8) + seed))];
const LETTER = JSON.parse(readFileSync('src/i18n/gu.json', 'utf8'))['post.idea.1'] + ' ' + JSON.parse(readFileSync('src/i18n/gu.json', 'utf8'))['type.palana'] + '.';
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
  { name: '35-links-offline', path: 'stage/1/', record: child(['ga']), act: async (p) => { await p.context().setOffline(true); await p.locator('[data-links]').first().scrollIntoViewIfNeeded(); } },
  { name: '36-go-offline', path: 'go/storyweaver-gujarati-stories/', act: async (p) => { await p.context().setOffline(true); } },
  // Phase 2
  { name: '40-home-2d', path: '', record: child(['ga', 'ma']), act: async (p) => { if (await p.locator('[data-to-2d]').isVisible()) await p.locator('[data-to-2d]').click(); }, whole: true },
  { name: '41-home-3d', path: '?3d=keep', record: { start: 'stage-3', done: ['en-1'], traces: {} }, act: async (p) => { await p.locator('.in-3d').waitFor({ timeout: 30_000 }); await p.waitForTimeout(1500); }, whole: true },
  { name: '42-home-today', path: '', record: child(['ga'], { day: { d: new Date().toLocaleDateString('en-CA'), s: 10, told: false, learn: true, show: true } }), act: async (p) => { await p.locator('[data-open=act]').click(); await p.locator('[data-panel=act]').scrollIntoViewIfNeeded(); } },
  { name: '43-stage-0', path: 'stage/0/', record: child(['ga', 'ma', 'na']), act: (p) => p.locator('[data-door]').click(), whole: true },
  { name: '44-stage-1-late', path: 'stage/1/', record: child([...ALL_LESSONS.slice(0, 24)], { traces: Object.fromEntries(ALL_LETTERS.slice(0, 16).map((l, i) => [l, wave(i)])) }), whole: true },
  { name: '45-stage-2', path: 'stage/2/', record: { start: 'stage-2', done: ['num-1', 'num-2'], traces: {} }, whole: true },
  { name: '46-stage-3', path: 'stage/3/', record: { start: 'stage-3', done: ['en-1'], traces: {} }, act: (p) => p.locator('[data-door]').click(), whole: true },
  { name: '47-school', path: 'school/' },
  { name: '48-school-1', path: 'school/1/', whole: true },
  { name: '49-school-9', path: 'school/9/', act: (p) => p.locator('[data-door]').click(), whole: true },
  { name: '50-story', path: 'make/story/', whole: true },
  { name: '51-story-place', path: 'make/story/', act: (p) => p.locator('[data-tab=place]').click(), whole: true },
  { name: '52-story-done', path: 'make/story/', act: async (p) => { for (let i = 0; i < 4; i++) await p.locator('[data-on]').click(); await p.waitForTimeout(700); }, whole: true },
  { name: '53-talk', path: 'make/talk/', record: child([], { talk: ['like.kites', 'like.cricket', 'like.games'] }), whole: true },
  { name: '54-talk-ready', path: 'make/talk/', record: child([], { talk: ['like.kites', 'like.cricket', 'like.games', 'can.run', 'can.read', 'learn.computers'] }), act: async (p) => { for (let i = 0; i < 3; i++) await p.locator('[data-on]').click(); }, whole: true },
  { name: '55-talk-going', path: 'make/talk/?t=1500', record: child([], { talk: ['like.kites', 'like.cricket', 'like.games', 'can.run', 'can.read', 'learn.computers'] }), act: async (p) => { for (let i = 0; i < 3; i++) await p.locator('[data-on]').click(); await p.locator('[data-start]').click(); await p.waitForTimeout(500); } },
  { name: '56-talk-done', path: 'make/talk/?t=200', record: child([], { talk: ['like.kites', 'like.cricket', 'like.games', 'can.run', 'can.read', 'learn.computers'] }), act: async (p) => { for (let i = 0; i < 3; i++) await p.locator('[data-on]').click(); await p.locator('[data-start]').click(); await p.waitForTimeout(700); }, whole: true },
  { name: '57-go-tip', path: 'go/vande-gujarat/?tip=channel.7', whole: true },
  { name: '58-go-account', path: 'go/digital-gujarat/', whole: true },
  // Phase 3
  { name: '60-road', path: 'road/', record: { start: 'stage-4', done: ['sci-1', 'sci-2', 'sci-3', 'kite'], traces: {} }, whole: true },
  { name: '61-home-road', path: '', record: { start: 'stage-4', done: ['sci-1', 'school', 'sci-2'], traces: {} }, whole: true },
  ...[4, 5, 6, 7, 8].map((n): Shot => ({ name: `62-stage-${n}`, path: `stage/${n}/`, record: { start: 'stage-4', done: ALL_LESSONS.slice(0, ALL_LESSONS.indexOf(['', '', '', '', 'sci-3', 'tool-2', 'code-3', 'ai-2', 'next-2'][n])), traces: {} }, act: async (p) => { for (const d of await p.locator('[data-door]').all()) await d.click(); }, whole: true })),
  { name: '63-love', path: 'love/', whole: true },
  { name: '64-love-all', path: 'love/', record: child(['kite'], { love: ['games', 'videos', 'drawing', 'music', 'cricket', 'animals', 'stories', 'machines'] }), act: async (p) => { for (const d of await p.locator('[data-door]').all()) await d.click(); }, whole: true },
  { name: '65-make', path: 'make/', record: child(['kite'], { love: ['music'] }), whole: true },
  { name: '66-explore', path: 'explore/', whole: true },
  ...['stories', 'science', 'computers', 'ai', 'money', 'signs'].map((id): Shot => ({ name: `67-explore-${id}`, path: `explore/${id}/`, act: async (p) => { for (const d of await p.locator('[data-door]').all()) await d.click(); }, whole: true })),
  { name: '70-letter-to', path: 'make/letter/', whole: true },
  { name: '71-letter-write', path: 'make/letter/', record: child([], { letter: ['to.ba'] }), act: async (p) => { await p.locator('[data-on]').click(); await p.locator('[data-idea]').first().click(); }, whole: true },
  { name: '72-letter-ready', path: 'make/letter/', record: child([], { letter: ['to.ba'], letterText: LETTER }), act: async (p) => { await p.locator('[data-on]').click(); await p.locator('[data-on]').click(); }, whole: true },
  ...['who', 'goal', 'walls', 'test', 'friend', 'done'].map((id, i): Shot => ({ name: `73-game-${i + 1}-${id}`, path: 'make/game/', record: child([], { game: { who: 0, goal: 0, blocks: [[1, 2], [1, 1], [2, 0]] } }), act: (p) => playGame(p, i), whole: true })),
  { name: '74-teach-pick', path: 'make/teach/', act: async (p) => { await p.locator('[data-thing=ball]').click(); await p.locator('[data-thing=hill]').click(); }, whole: true },
  ...['draw', 'test', 'guess', 'result'].map((id, i): Shot => ({ name: `75-teach-${i + 1}-${id}`, path: 'make/teach/', act: (p) => teach(p, [0, 6, 6, 11][i], id === 'draw' ? 'ink' : id === 'guess' ? 'ok' : ''), whole: true })),
  { name: '76-cricket', path: 'make/cricket/', record: child([], { match: [1, 4, 0, -1, 2, 6, 1, 1] }), whole: true },
  { name: '77-cricket-sum', path: 'make/cricket/', record: child([], { match: [1, 4, 0, -1, 2, 6, 1, 1, 0, 2, 4, 0, 6, 1, 2, 0, 1, 1] }), act: async (p) => { await p.locator('[data-end]').click(); await p.locator('[data-answers] button', { hasText: /^10.7$/ }).click(); }, whole: true },
  { name: '78-film', path: 'make/film/', whole: true },
  { name: '79-film-ready', path: 'make/film/', record: child([], { film: ['topic.toy', 'say.hello', 'say.first', 'say.end'] }), act: async (p) => { await p.locator('[data-on]').click(); await p.locator('[data-on]').click(); }, whole: true },
  { name: '80-plan', path: 'make/plan/', whole: true },
  { name: '81-plan-ready', path: 'make/plan/', record: child([], { plan: ['love.nature', 'next.sci', 'daily.read', 'daily.english', 'help.family', 'ai.leaf'] }), act: async (p) => { for (let i = 0; i < 5; i++) await p.locator('[data-on]').click(); }, whole: true },
  ...['flip', 'tune', 'toy'].map((id): Shot => ({ name: `82-${id}`, path: `make/${id}/`, whole: true })),
  { name: '83-go-camera', path: 'go/teachable-machine/', whole: true },
  { name: '84-go-soar', path: 'go/skill-india-digital-hub-soar-ai-courses/', whole: true },
  { name: '85-school-10', path: 'school/10/', act: (p) => p.locator('[data-door]').click(), whole: true },
  // Phase 4
  { name: '90-poster', path: 'poster/', whole: true },
  { name: '91-credits', path: 'credits/', whole: true },
  { name: '92-offline', path: 'offline/' },
  { name: '93-parents-saved', path: 'parents/', act: async (p) => { await p.locator('[data-saved=saved]').waitFor({ timeout: 40_000 }); }, whole: true },
  { name: '94-parents-offline', path: 'parents/', act: async (p) => { await p.context().setOffline(true); await p.waitForTimeout(200); }, whole: true },
  // Home on other windows, still and in 3D
  { name: '95-home-tablet', path: '', record: child(['ga', 'ma']), size: [768, 1024], whole: true },
  { name: '96-home-computer', path: '', record: child(['ga', 'ma']), size: [1440, 900], whole: true },
  { name: '97-home-computer-new', path: '', size: [1440, 900] },
  { name: '98-home-computer-3d', path: '?3d=keep', record: child(['ga', 'ma']), size: [1440, 900], act: async (p) => { await p.locator('.in-3d').waitFor({ timeout: 30_000 }); await p.waitForTimeout(2500); } },
  { name: '99-home-first-3d', path: '?3d=keep', act: async (p) => { await p.locator('.in-3d').waitFor({ timeout: 30_000 }); await p.waitForTimeout(2000); } },
  // The celebration at the end of a stage (drawn and in 3D), a model on a lesson card, and the places of Stages 4 to 8 (62-stage-*)
  ...[1, 5].flatMap((n): Shot[] => [
    { name: `100-party-${n}`, path: `party/?stage=${n}`, record: child(ALL_LESSONS), act: async (p) => { await p.waitForTimeout(5500); } },
    { name: `101-party-${n}-3d`, path: `party/?stage=${n}&3d=keep`, record: child(ALL_LESSONS), act: async (p) => { await p.locator('.in-3d').waitFor({ timeout: 30_000 }); await p.waitForTimeout(5500); } },
  ]),
  { name: '102-model', path: 'lesson/pa/?3d=keep', record: child(ALL_LESSONS.slice(0, ALL_LESSONS.indexOf('pa'))), act: async (p) => { await p.locator('.in-3d canvas').waitFor({ timeout: 30_000 }); await p.waitForTimeout(1500); } },
  // Every card of every kind of new lesson
  ...['me-ask', 'safe-body', 'safe-sad', 'chha', 'nna', 'words-5', 'bara-i', 'bara-all', 'num-1', 'num-4', 'num-5', 'num-6', 'num-7', 'story-1', 'story-3', 'en-1', 'en-2', 'en-5', 'en-8', ...ALL_LESSONS.filter((id) => Number(stageOf(id)) >= 4)].flatMap((id) => lesson(id).cards.map((c, i): Shot => ({
    name: `L-${id}-${i + 1}-${c.type}`, path: `lesson/${id}/`, record: child(ALL_LESSONS.slice(0, ALL_LESSONS.indexOf(id))),
    act: async (p) => { await next(p, i); if (c.type === 'surprise') await p.waitForTimeout(1800); if (c.type === 'count') for (const b of (await p.locator('.card:not([hidden]) [data-count] button').all()).slice(0, 3)) await b.click(); if (c.type === 'order') await p.locator('.card:not([hidden]) .word-button').first().click(); },
  }))),
];
// The same again on a computer and on a tablet, in Gujarati: every numbered picture, and the first card of each kind.
const kinds = new Set<string>(), bigger = shots.filter((s) => { const kind = s.name.startsWith('L-') ? s.name.split('-').at(-1)! : s.name; if (s.size || kinds.has(kind)) return false; kinds.add(kind); return true; });
shots.push(...bigger.flatMap((s): Shot[] => [{ ...s, name: `W-${s.name}`, size: [1366, 768], big: true }, { ...s, name: `T-${s.name}`, size: [820, 1180], big: true }]));
const browser = await chromium.launch({ args: DRAW_3D });
const jobs = shots.filter((s) => only.test(s.name)).flatMap((s) => (['gu', 'en'] as const).filter((l) => l === 'gu' || !(s.big || s.name === '31-lost')).map((lang) => ({ ...s, lang })));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const [width, height] = j.size ?? [360, 740], phone = width < 700;
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone });
    const page = await context.newPage(); page.setDefaultTimeout(8000);
    await pretendVoices(page);
    if (j.record) await remember(page, 'mor', j.record);
    await page.goto(site + (j.lang === 'en' ? 'en/' : '') + j.path);
    await page.waitForTimeout(500);
    // A picture that cannot be made is reported, and the others go on.
    try { await j.act?.(page); } catch (e) { missed++; console.log(`COULD NOT DO ${j.name}-${j.lang}: ${String(e).split('\n')[0]}`); }
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${out}/${j.name}-${j.lang}.png`, fullPage: j.whole });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    if (wide > width) console.log(`TOO WIDE ${j.name}-${j.lang}: ${wide}px`);
    await context.close();
  }
}));
await browser.close();
console.log(`Pictures are in ${out}/`);
if (missed) process.exitCode = 1;
