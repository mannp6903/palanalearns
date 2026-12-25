// The pages of Phase 3: the road to the world, "What do you love?", Explore, and every maker, step by step, in both languages.
import { expect, test, type Page } from './test.ts';
import { readFileSync } from 'node:fs';
import { problemsOn } from './controls.ts';
import { card, playGame, pretendVoices, remember, said, saved, sketch, solve, teach } from './helpers.ts';
import { LOVES, PROJECTS } from '../../src/lib/love.ts';
import { TOPICS } from '../../src/lib/topics.ts';
import { ALL_LESSONS, STAGE_0, stageOf } from '../../src/lib/path.ts';
import { adultFirst, lowestAge, type Resource } from '../../src/lib/resource-file.ts';

const resources = JSON.parse(readFileSync('src/data/resources.json', 'utf8')) as Resource[];
const at = (page: Page, time = '2026-12-24T10:00:00Z') => page.clock.setFixedTime(time);
const big = (done: string[] = [], more = {}) => ({ start: 'stage-4', done, traces: {}, ...more });
const upTo = (stage: number) => ALL_LESSONS.filter((l) => Number(stageOf(l)) >= 4 && Number(stageOf(l)) < stage);
/** Nothing typed, drawn or chosen may leave the phone. */
const quietNet = (page: Page) => { const seen: string[] = []; page.on('request', (r) => { if (r.method() !== 'GET' || !/^(http:\/\/localhost:4322\/|data:|blob:)/.test(r.url())) seen.push(`${r.method()} ${r.url()}`); }); return seen; };
/** Next, on the screens where the child chooses. `n` choices are tapped first. */
const pickThen = async (page: Page, n: number) => { for (let i = 0; i < n; i++) await page.locator('section:not([hidden]) > .stack [data-choice]').nth(i).click(); await page.locator('[data-on]').click(); };

test('the road to the world: clouds lie on places not reached, the next one shines, and Home shows it as one place', async ({ page }) => {
  await remember(page, 'mor', big([...STAGE_0, 'hand', 'school', 'kite', 'experiment', 'letter', ...upTo(6)])); await page.goto('./');
  const strip = page.locator('.road-strip'); await expect(strip).toHaveClass(/now/); await expect(strip.locator('.place-cloud')).toBeHidden(); await expect(page.locator('.map .place.now')).toHaveCount(0);
  await strip.locator('a').click(); await expect(page).toHaveURL(/road\/$/);
  for (const n of [4, 5, 6, 7, 8]) await expect(page.locator(`[data-place="${n}"] .place-cloud`)).toBeVisible({ visible: n > 6 });
  await expect(page.locator('.way .now')).toHaveAttribute('data-place', '6');
  // A far place can still be looked at. Its lessons wait, and it says so kindly.
  await page.locator('[data-place="8"] a').click(); await expect(page).toHaveURL(/stage\/8\/$/);
  await page.locator('[data-lesson-id=next-1] a').click(); await expect(page.locator('[data-path-note]')).toHaveText('પહેલાં આ કરીએ');
});
test('each of Stages 4 to 8 ends with something to make, and making it is remembered', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big());
  for (const [n, href] of [[5, 'letter'], [6, 'game'], [7, 'teach'], [8, 'plan']] as const) { await page.goto(`stage/${n}/`); await expect(page.locator(`#made a[href="/make/${href}/"]`)).toBeVisible(); }
  await page.goto('stage/4/#made'); await page.locator('[data-made-it=experiment]').click(); await expect(page.locator('[data-made-note]')).not.toBeEmpty(); expect((await saved(page, 'mor')).done).toEqual(['experiment']);
});

test('What do you love? The answer is kept, brings fitting projects, and moves them up on the Make page', async ({ page, noInternet }) => {
  await pretendVoices(page); await at(page); await remember(page, 'mor', big(['tune'])); await page.goto('make/'); await page.locator('.project a').click(); await expect(page).toHaveURL(/love\/$/);
  await expect(page.locator('[data-part-of]:visible')).toHaveCount(0); await expect(page.locator('[data-love]')).toHaveCount(LOVES.length);
  await page.locator('[data-love=music]').click(); await expect.poll(async () => (await said(page)).map((s) => s.text)).toContain('સંગીત');
  await expect(page.locator('[data-part-of=music]')).toBeVisible(); await expect(page.locator('[data-part-of=music] [data-project=tune]')).toHaveClass(/made/); await expect(page.locator('[data-part-of=music] [data-link=chrome-music-lab]')).toBeVisible({ visible: !noInternet });
  await page.locator('[data-love=machines]').click(); await page.locator('[data-love=music]').click(); await expect(page.locator('[data-part-of]:visible')).toHaveCount(1);
  await page.reload(); await expect(page.locator('[data-love=machines]')).toHaveAttribute('aria-pressed', 'true'); expect((await saved(page, 'mor')).love).toEqual(['machines']);
  await page.goto('make/'); await expect(page.locator('[data-projects] [data-project]')).toHaveCount(PROJECTS.length); await expect(page.locator('[data-projects] [data-project]').first()).toHaveAttribute('data-project', 'toy');
  await expect(page.locator('main')).not.toContainText(/[0-9૦-૯]/);
});
test('every project of "What do you love?" opens, and a link for bigger children or with an adult is behind its door @online', async ({ page }) => {
  await pretendVoices(page); await at(page); await remember(page, 'mor', big([], { love: LOVES.map((l) => l.id) })); await page.goto('love/');
  const paths = await page.locator('[data-part-of] [data-project] a').evaluateAll((l) => l.map((a) => a.getAttribute('href')!)); expect(paths.length).toBeGreaterThanOrEqual(LOVES.length);
  for (const l of LOVES) for (const id of l.links) { const r = resources.find((x) => x.id === id)!, link = page.locator(`[data-part-of=${l.id}] [data-link=${id}]`); await expect(link).toBeVisible({ visible: !adultFirst(r) && (lowestAge(r) ?? 0) <= 6 }); }
  await page.locator('[data-part-of=animals] [data-door]').click(); await expect(page.locator('[data-part-of=animals] [data-link=teachable-machine]')).toBeVisible(); await expect(page.locator('[data-part-of=animals] .door')).toContainText('પહેલાં મોટાને બોલાવો');
  for (const p of paths) { const r = await page.goto(p); expect(r!.status(), p).toBe(200); }
});

test('Explore: picture topics, at most 6 links in each, bigger ones behind a door, and our own project first @online', async ({ page }) => {
  await pretendVoices(page); await at(page); await page.goto('explore/');
  const topics = await page.locator('.grid a').evaluateAll((l) => l.map((a) => a.getAttribute('href')!.split('/').at(-2)!)); expect(topics).toEqual(TOPICS.map(([id]) => id));
  for (const id of topics) {
    await page.goto(`explore/${id}/`); await expect(page.locator('[data-project]')).toHaveCount(1); await expect(page.locator('[data-links]:visible').first()).toBeVisible();
    const open = await page.locator('[data-link]:visible').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.link!));
    for (const o of open) { const r = resources.find((x) => x.id === o)!; expect(lowestAge(r) ?? 0, o).toBeLessThanOrEqual(6); expect(adultFirst(r), o).toBe(false); }
    for (const d of await page.locator('[data-door]').all()) await d.click();
    const n = await page.locator('[data-link]:visible').count(); expect(n, id).toBeGreaterThan(0); expect(n, id).toBeLessThanOrEqual(6);
  }
});
test('Explore: with no link to show, or no internet, it says so kindly and still offers something to make @online', async ({ page, context }) => {
  await pretendVoices(page); await at(page, '2027-03-01T10:00:00Z'); await page.goto('explore/science/');
  await expect(page.locator('[data-no-link] [data-when=online]')).toBeVisible(); await expect(page.locator('[data-link]:visible')).toHaveCount(0); await expect(page.locator('[data-project]')).toBeVisible();
  await context.setOffline(true); await expect(page.locator('[data-no-link] [data-when=offline]')).toBeVisible(); await expect(page.locator('[data-no-link] [data-when=online]')).toBeHidden();
});

test('typing: big letters and the full stop do not matter, and a child without a keyboard is not stuck', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big(ALL_LESSONS.slice(0, ALL_LESSONS.indexOf('tool-2')))); await page.goto('lesson/tool-2/');
  while ((await card(page).getAttribute('data-card')) !== 'type') await page.locator('[data-next]').click();
  await card(page).locator('[data-type]').fill('ca'); await expect(page.locator('[data-next]')).not.toHaveClass(/ready/);
  await card(page).locator('[data-type]').fill(' CAT. '); await expect(page.locator('[data-next]')).toHaveClass(/ready/); await expect(card(page).locator('[data-note]')).not.toBeEmpty();
  await page.locator('[data-next]').click(); await expect(card(page)).toHaveAttribute('data-card', 'type'); await page.locator('[data-next]').click(); await expect(card(page)).not.toHaveAttribute('data-card', 'type');
});
test('arrows: a program that does not work is normal. The arrow to change shines, and there is no cross', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big(ALL_LESSONS.slice(0, ALL_LESSONS.indexOf('code-1')))); await page.goto('lesson/code-1/');
  while ((await card(page).getAttribute('data-card')) !== 'arrows') await page.locator('[data-next]').click();
  await expect(card(page).locator('[data-run]')).toBeDisabled();
  await card(page).locator('[data-arrow=L]').click(); await card(page).locator('[data-run]').click();
  await expect(card(page).locator('[data-steps] .look')).toHaveCount(1); await expect(card(page).locator('[data-note]')).not.toBeEmpty(); await expect(page.locator('[data-next]')).not.toHaveClass(/ready/);
  // Too short is not wrong: it says "one more".
  await card(page).locator('[data-undo]').click(); await expect(card(page).locator('[data-steps] button')).toHaveCount(0); await card(page).locator('[data-arrow=R]').click(); await card(page).locator('[data-run]').click(); await expect(card(page).locator('[data-run]')).toBeEnabled(); await expect(card(page).locator('[data-steps] .look')).toHaveCount(0);
  await card(page).locator('[data-undo]').click(); await solve(card(page)); await expect(page.locator('[data-next]')).toHaveClass(/ready/);
});

test('letter: typed, kept after a refresh, never sent, and read at home', async ({ page }) => {
  const seen = quietNet(page); await pretendVoices(page); await remember(page, 'mor', big()); await page.goto('make/letter/');
  await pickThen(page, 1); await expect(page.locator('[data-on]')).toBeHidden(); await expect(page.locator('section:not([hidden]) [data-dear]')).toContainText('વહાલાં દાદી');
  await page.locator('[data-idea]').first().click(); await page.locator('[data-text]').pressSequentially('cat'); await expect(page.locator('[data-on]')).toBeVisible();
  const text = await page.locator('[data-text]').inputValue(); expect(text).toMatch(/કે cat$/); await page.reload(); await page.locator('[data-on]').click(); await expect(page.locator('[data-text]')).toHaveValue(text);
  await page.locator('[data-on]').click(); await expect(page.locator('[data-words]')).toHaveText(text); await page.locator('[data-read-it]').click();
  const s = await saved(page, 'mor'); expect(s.done).toEqual(['letter']); expect(s.letterText).toBe(text); expect(seen).toEqual([]);
});
test('my own game: choose, build, test, let a friend play, make it better. A field with no way through is noticed', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big()); await page.goto('make/game/');
  await page.locator('[data-step=who] [data-piece="3"]').click(); await page.locator('[data-on]').click(); await page.locator('[data-step=goal] [data-piece="4"]').click(); await page.locator('[data-on]').click();
  // Trees all around the start: no way. The game says so, and Next waits.
  await page.locator('[data-square="8"]').click(); await page.locator('[data-square="13"]').click(); await expect(page.locator('[data-field-note]')).not.toBeEmpty(); await expect(page.locator('[data-on]')).toBeHidden();
  await page.locator('[data-square="13"]').click(); await expect(page.locator('[data-field-note]')).toBeEmpty(); await page.locator('[data-on]').click();
  await expect(page.locator('[data-on]')).toBeHidden(); await solve(page.locator('section[data-step=test]')); await page.locator('[data-on]').click();
  // The first answer always leads to one change, even "it was fun". Then the game is ready.
  await page.locator('[data-was=fun]').click(); await expect(page.locator('section[data-step=walls]')).toBeVisible(); await page.locator('[data-square="6"]').click(); await page.locator('[data-on]').click(); await solve(page.locator('section[data-step=test]')); await page.locator('[data-on]').click(); await page.locator('[data-was=fun]').click();
  await expect(page.locator('section[data-step=done]')).toBeVisible(); const s = await saved(page, 'mor'); expect(s.done).toEqual(['game']); expect(s.game).toEqual({ who: 3, goal: 4, blocks: [[0, 2], [2, 1]] });
  await page.reload(); await expect(page.locator('[data-step=who] [data-piece="3"]')).toHaveAttribute('aria-pressed', 'true');
  // "Too hard" on a field without trees must not say "take away one tree".
  const words = JSON.parse(readFileSync('src/i18n/gu.json', 'utf8'));
  for (const [blocks, key] of [[[], 'game.change'], [[[1, 1]], 'game.takeTree']] as const) {
    await page.evaluate((b) => { const k = 'palana:a:mor', s = JSON.parse(localStorage.getItem(k)!); s.game.blocks = b; localStorage.setItem(k, JSON.stringify(s)); }, blocks as unknown as number[][]);
    await page.reload(); for (let i = 0; i < 3; i++) await page.locator('[data-on]').click(); await solve(page.locator('section[data-step=test]')); await page.locator('[data-on]').click();
    await page.locator('[data-was=hard]').click(); await expect(page.locator('[data-field-note]')).toHaveText(words[key]);
  }
});
test('teach the phone: it learns from the drawings on this phone only, and a miss becomes one more example. No camera', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { get() { throw new Error('camera'); } }); }); const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  const seen = quietNet(page); await pretendVoices(page); await remember(page, 'mor', big()); await page.goto('make/teach/');
  await expect(page.locator('[data-begin]')).toBeHidden(); await teach(page, 0); await page.locator('[data-ok]').click(); await expect(page.locator('[data-note]')).not.toBeEmpty(); // an empty paper is not a drawing
  for (let i = 0; i < 6; i++) { await sketch(page, i % 2 ? 'hill' : 'ball', i); await page.locator('[data-ok]').click(); }
  expect((await saved(page, 'mor')).learned.seen).toHaveLength(6);
  let right = 0; for (let i = 6; i < 11; i++) { const thing = i % 2 ? 'hill' : 'ball'; await sketch(page, thing, i); await page.locator('[data-ok]').click(); const hit = await page.locator(`[data-said] [data-of=${thing}]`).count(); right += hit; await page.locator(`[data-was="${hit}"]`).click(); }
  expect(right).toBeGreaterThanOrEqual(4); await expect(page.locator('.score [data-right]')).toHaveText(String(right));
  const learned = (await saved(page, 'mor')).learned; expect(learned.pair).toEqual(['ball', 'hill']); expect(learned.seen.map((x: [number, string]) => x[0])).toEqual([0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]);
  await page.locator('[data-told]').click(); expect((await saved(page, 'mor')).done).toEqual(['teach']);
  // Opened again, it still knows them. The child can also start with two new things.
  await page.reload(); await expect(page.locator('section[data-step=draw]')).toBeVisible(); await expect(page.locator('[data-target] [data-of]')).toHaveCount(2);
  expect(seen).toEqual([]); expect(errors).toEqual([]);
});
test('cricket: the score is kept while the phone is in a pocket, and the average is explained', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big()); await page.goto('make/cricket/');
  const ball = async (...b: number[]) => { for (const n of b) await page.locator(`[data-run-ball="${n}"]`).click(); };
  await ball(1, 4); await page.locator('[data-end]').click(); await expect(page.locator('[data-note]')).not.toBeEmpty(); await expect(page.locator('section[data-step=sum]')).toBeHidden();
  await ball(6); await page.locator('[data-undo-ball]').click(); await ball(0, -1, 2, 6, 1); await page.reload();
  await expect(page.locator('[data-total]')).toHaveText('14'); await expect(page.locator('[data-over]')).toHaveText('1.1'); await expect(page.locator('[data-outs]')).toHaveText('1');
  await page.locator('[data-end]').click(); await expect(page.locator('[data-known]')).toBeHidden(); await page.locator('[data-answers] button').filter({ hasNotText: /^7$/ }).first().click(); await expect(page.locator('[data-answers] .look')).toHaveText('7');
  await page.locator('[data-answers] button').filter({ hasText: /^7$/ }).click(); await expect(page.locator('[data-figures]')).toHaveText('14 ÷ 2 = 7'); await page.locator('[data-told]').click(); expect((await saved(page, 'mor')).done).toEqual(['cricket']);
  // Eight balls: the last over is a short one, so the page says how it is counted. After twelve balls it says nothing.
  await expect(page.locator('[data-short]')).toBeVisible();
  await page.locator('[data-new-match]').click(); await expect(page.locator('[data-total]')).toHaveText('0');
  const spoken = async (n: number, word: string) => { await ball(n); await expect.poll(async () => (await said(page)).at(-1)?.text).toBe(word); };
  for (const [n, word] of [[4, 'ચાર'], [0, 'શૂન્ય'], [-1, 'આઉટ']] as const) await spoken(n, word);
  await ball(1, 1, 1); await page.locator('[data-end]').click(); await expect(page.locator('section[data-step=sum]')).toBeVisible(); await expect(page.locator('[data-short]')).toBeHidden();
});
test('film and plan: choose, keep, and done at home. The film page never asks to send it', async ({ page }) => {
  await pretendVoices(page); await at(page); await remember(page, 'mor', big());
  await page.goto('make/film/'); for (const n of [1, 3]) await pickThen(page, n); await expect(page.locator('.lines li:visible')).toHaveCount(4); await expect(page.locator('main')).toContainText('ઇન્ટરનેટ પર ન મૂકો'); await expect(page.locator('main input, main [type=file]')).toHaveCount(0); await page.locator('[data-told]').click();
  await page.goto('make/plan/'); for (const n of [1, 1, 2, 1, 1]) await pickThen(page, n); await expect(page.locator('.lines li:visible')).toHaveCount(6); await page.locator('[data-told]').click();
  const s = await saved(page, 'mor'); expect(s.done).toEqual(['film', 'plan']); expect(s.film).toHaveLength(4); expect(s.plan).toHaveLength(6);
  await page.goto('./'); await expect(page.locator('[data-main]')).toBeVisible();
});
test('projects without a phone: four steps, and "I made it"', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', big());
  for (const p of ['flip', 'tune', 'toy']) { await page.goto(`make/${p}/`); await expect(page.locator('main ol > li')).toHaveCount(4); await page.locator(`[data-made-it=${p}]`).click(); await expect(page.locator('[data-made-note]')).not.toBeEmpty(); }
  expect((await saved(page, 'mor')).done).toEqual(['flip', 'tune', 'toy']);
  // Scissors and balloons: the first thing on the page is the line about an adult.
  for (const p of ['make/toy/', 'stage/4/', 'en/make/toy/', 'en/stage/4/']) { await page.goto(p); await expect(page.locator('.how-care')).toBeVisible(); await expect(page.locator('.how-care')).toContainText(p.startsWith('en') ? 'adult' : 'મોટાની'); await expect(page.locator('.how-care + .how-to')).toBeVisible(); }
});
test('when everything is done, Home still has something to make', async ({ page }) => {
  const all = [...ALL_LESSONS, 'hand', 'school', 'made', 'kite', 'story', 'talk', 'experiment', 'letter', 'game', 'teach', 'plan'];
  await remember(page, 'mor', big(all)); await page.goto('./'); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/party/'); // the last celebration comes first
  await page.goto('party/'); await expect(page.locator('[data-on]')).toHaveAttribute('href', '/love/'); await page.goto('./'); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/love/'); await expect(page.locator('.place.now')).toHaveCount(0); await expect(page.locator('.place-cloud:visible')).toHaveCount(0);
});

for (const lang of ['', 'en/']) {
  const watch = (page: Page) => { const problems: string[] = []; return { problems, look: async (where: string) => { await page.waitForTimeout(330); problems.push(...(await problemsOn(page, lang + where))); } }; };
  test(`buttons and speakers in every step of the game and the cricket score (${lang || 'gu/'})`, async ({ page }) => {
    test.setTimeout(60_000); const { problems, look } = watch(page); await pretendVoices(page); await remember(page, 'mor', big([], { game: { who: 0, goal: 0, blocks: [[1, 2], [1, 1]] } }));
    for (let i = 0; i <= 5; i++) { await page.goto(`${lang}make/game/`); await playGame(page, i); await look(`game ${i + 1}`); }
    await page.goto(`${lang}make/cricket/`); for (const n of [1, 4, 0, -1, 2, 6, 6]) await page.locator(`[data-run-ball="${n}"]`).click(); await look('cricket'); await page.locator('[data-end]').click(); await look('cricket, the sum'); await page.locator('[data-answers] button').filter({ hasText: /^9.5$/ }).click(); await look('cricket, the average');
    expect(problems).toEqual([]);
  });
  test(`buttons and speakers in every step of teach the phone (${lang || 'gu/'})`, async ({ page }) => {
    test.setTimeout(60_000); const { problems, look } = watch(page); await pretendVoices(page); await remember(page, 'mor', big());
    for (const [n, last] of [[0, ''], [6, 'ok'], [11, '']] as const) { await page.evaluate(() => localStorage.removeItem('palana:a:mor')).catch(() => {}); await page.goto(`${lang}make/teach/`); if (!n) await look('teach, pick'); await teach(page, n, last); await look(`teach ${n}`); }
    expect(problems).toEqual([]);
  });
  test(`buttons and speakers in every step of the letter, the film, the plan, love and the doors (${lang || 'gu/'})`, async ({ page }) => {
    test.setTimeout(60_000); const { problems, look } = watch(page); await pretendVoices(page); await at(page); await remember(page, 'mor', big(['kite'], { love: LOVES.map((l) => l.id), letterText: 'cat' }));
    await page.goto(`${lang}make/letter/`); await look('letter, to'); await pickThen(page, 1); await look('letter, write'); await page.locator('[data-on]').click(); await look('letter, ready');
    for (const [p, steps] of [['film', [1, 3]], ['plan', [1, 1, 2, 1, 1]]] as const) { await page.goto(`${lang}make/${p}/`); for (const n of steps) { await look(p); await pickThen(page, n); } await look(`${p}, ready`); }
    for (const p of ['love/', 'explore/stories/', 'explore/ai/', 'stage/4/', 'stage/6/', 'stage/7/', 'stage/8/']) { await page.goto(`${lang}${p}`); for (const d of await page.locator('[data-door]:visible').all()) await d.click(); await look(`${p}, all doors open`); }
    expect(problems).toEqual([]);
  });
}
