import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { card, finishLesson, paint, pretendVoices, remember, said, saved } from './helpers.ts';
import { ALL_LESSONS, LESSONS, LETTERS, nextStep, stepsFor } from '../../src/lib/path.ts';

const ADDRESS: Record<string, string> = { kite: 'make/kite-game/', made: 'stage/1/#made', hand: 'stage/0/#made', story: 'make/story/', talk: 'make/talk/', school: 'school/',
  experiment: 'stage/4/#made', letter: 'make/letter/', game: 'make/game/', teach: 'make/teach/', plan: 'make/plan/', love: 'love/' };
const addressOf = (step: string) => `/${ADDRESS[step] ?? `lesson/${step}/`}`;

test('two taps to the first lesson, it speaks by itself, and a child can finish it', async ({ page }) => {
  await pretendVoices(page);
  await page.goto('./');
  await expect(page.locator('.places')).toBeHidden(); // first visit: one big button only
  await page.locator('[data-main]').tap(); // tap 1
  await page.locator('[data-animal=mor] a').tap(); // tap 2
  await expect(card(page)).toHaveAttribute('data-game', '1');
  await expect.poll(async () => (await said(page)).map((s) => s.lang)).toContain('gu-IN');
  await expect(card(page).locator('[data-option]')).toHaveCount(3);
  await card(page).locator('[data-show-me]').tap();
  await expect(card(page)).toHaveAttribute('data-card', 'meet');
  await finishLesson(page);
  await expect(page.locator('[data-finish]')).toHaveAttribute('href', '/lesson/ma/');
  expect((await saved(page, 'mor')).done).toEqual(['ga']);
  await page.reload(); await page.goto('./');
  await expect(page.locator('[data-kite-letter]')).toHaveText('મ');
  await expect(page.locator('[data-main]')).toHaveAttribute('href', '/lesson/ma/');
});

test('the first card is ready within 10 seconds on a slow connection @online', async ({ page }) => {
  await pretendVoices(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const start = Date.now();
  await page.goto('./', { waitUntil: 'commit' });
  await page.locator('[data-main]').tap();
  await page.locator('[data-animal=hathi] a').tap();
  await card(page).locator('[data-option]').first().waitFor();
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(0);
  const s = (Date.now() - start) / 1000;
  console.log(`      first card ready and speaking after ${s.toFixed(1)} seconds (400 kbit/s, slow phone)`);
  expect(s).toBeLessThan(10);
});

test('a child who was here before and taps the big button before the page is ready still gets the next lesson, in both languages @online', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  // The code of the Home page never comes, as on a very slow phone. All other code does.
  let held = 0; await page.route('**/_astro/index.astro*.js', () => { held++; });
  for (const lang of ['', 'en/']) for (const button of ['[data-learn]', '[data-main]']) {
    await page.goto(`./${lang}`, { waitUntil: 'commit' }); await page.locator(button).tap();
    await expect(page).toHaveURL(new RegExp(`:\\d+/${lang}lesson/ma/$`));
  }
  expect(held).toBeGreaterThan(3);
  // Back goes to Home, not to the animals and round again.
  await page.goBack({ waitUntil: 'commit' }); await expect(page).toHaveURL(/\/en\/$/);
});

test('a new child can still go back from the first lesson and choose another animal', async ({ page }) => {
  await pretendVoices(page); await page.goto('./'); await page.locator('[data-main]').tap(); await page.locator('[data-animal=mor] a').tap();
  await expect(page).toHaveURL(/\/lesson\/ga\/$/); await expect(card(page)).toHaveAttribute('data-game', '1');
  await page.goBack(); await expect(page).toHaveURL(/\/animals\/$/); await page.locator('[data-animal=unt] a').tap(); await expect(page).toHaveURL(/\/lesson\/ga\/$/);
  expect(await page.evaluate(() => localStorage.getItem('palana:last'))).toContain('unt');
});

// All lessons of Stages 0 to 8, shared out over some tests, so they run side by side. Each one must also lead to the right next step.
const PARTS = 16;
for (let part = 0; part < PARTS; part++) test(`every lesson can be finished and leads to the next step (${part + 1} of ${PARTS})`, async ({ page }) => {
  test.setTimeout(60_000);
  await pretendVoices(page);
  await page.goto('help/');
  for (const [n, id] of ALL_LESSONS.entries()) {
    if (n % PARTS !== part) continue;
    // A child who has done everything before this lesson.
    const steps = stepsFor('ga'), done = steps.slice(0, Math.max(0, steps.indexOf(id)));
    await page.evaluate((d) => { localStorage.setItem('palana:last', 'unt'); localStorage.setItem('palana:a:unt', JSON.stringify({ start: 'ga', done: d, traces: {}, party: [0, 1, 2, 3, 4, 5, 6, 7, 8] })); }, done); // the celebrations: party.spec.ts
    await page.goto(`lesson/${id}/`);
    await finishLesson(page);
    const s = await saved(page, 'unt');
    expect(s.done).toEqual([...done, id]); expect(s.day.learn).toBe(true);
    if (await page.locator('[data-card=trace][data-keep]').count()) expect(Object.keys(s.traces)).toContain(id);
    const next = nextStep({ start: 'ga', done: s.done }); expect(next).not.toBe(id);
    await expect(page.locator('[data-finish]')).toHaveAttribute('href', addressOf(next));
  }
});

test('after the first letters: the poster of the child\'s own letters, kept on the phone', async ({ page }) => {
  await remember(page, 'unt', { start: 'ga', done: [...LESSONS, 'me-ask', 'safe-body'], traces: Object.fromEntries(LETTERS.map((l) => [l, [[10, 10, 90, 90]]])) });
  await page.goto('stage/1/#made');
  await expect(page.locator('[data-poster]')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.locator('[data-keep]').click();
  expect((await download).suggestedFilename()).toBe('palana.png');
  await expect.poll(async () => (await saved(page, 'unt')).done).toContain('made');
  await page.goto('./');
  await expect(page.locator('[data-main]')).not.toHaveAttribute('href', /#made/);
});

const places: [name: string, right: number, address: RegExp][] = [
  ['miss on card 1 starts at the first letter', 0, /lesson\/ga\/$/], ['miss on card 2 starts at the first letter', 1, /lesson\/ga\/$/],
  ['miss on card 3 starts at the first words', 2, /lesson\/words-1\/$/], ['miss on card 4 starts at numbers and stories', 3, /lesson\/num-1\/$/],
  ['miss on card 5 starts at English', 4, /lesson\/en-1\/$/], ['miss on card 6 starts at English', 5, /lesson\/en-1\/$/], ['all six right starts at the first experiment', 6, /lesson\/sci-1\/$/],
];
for (const [name, right, address] of places) test(`starting game: ${name}`, async ({ page }) => {
  await pretendVoices(page);
  await page.addInitScript(() => localStorage.setItem('palana:last', 'sinh'));
  await page.goto('lesson/ga/');
  for (let i = 1; i <= right; i++) { await expect(card(page)).toHaveAttribute('data-game', String(i)); await card(page).locator('[data-right]').click(); }
  if (right < 6) { await expect(card(page)).toHaveAttribute('data-game', String(right + 1)); await card(page).locator('[data-option]:not([data-right])').first().click(); }
  await expect(page).toHaveURL(address);
  await expect(page.locator('[data-game]:not([hidden])')).toHaveCount(0);
});

test('brothers and sisters: two animals keep separate progress, and "start again" clears only one', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.length) { localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga', 'ma'], traces: {} })); localStorage.setItem('palana:a:unt', JSON.stringify({ start: 'ga', done: ['ga'], traces: {} })); } });
  await page.goto('animals/'); await page.locator('[data-animal=mor] a').click();
  await expect(page.locator('[data-kite-letter]')).toHaveText('ન');
  await page.goto('animals/'); await page.locator('[data-animal=unt] a').click();
  await expect(page.locator('[data-kite-letter]')).toHaveText('મ');
  await page.goto('animals/'); await page.locator('[data-ask]').click(); await page.locator('[data-no]').click();
  expect(await saved(page, 'unt')).not.toBeNull();
  await page.locator('[data-ask]').click(); await page.locator('[data-yes]').click(); await page.waitForLoadState();
  await expect.poll(() => saved(page, 'unt')).toBeNull();
  expect((await saved(page, 'mor')).done).toEqual(['ga', 'ma']);
});

test('a miss is kind: the right one lights up, no cross, no score', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'popat', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('lesson/ma/');
  for (let i = 0; i < 3; i++) await page.locator('[data-next]').click();
  await card(page).locator('[data-option]:not([data-right])').first().click();
  await expect(card(page).locator('[data-right]')).toHaveClass(/look/);
  // The one that was tapped looks exactly like before, and like the other one. Nothing red, no cross, no number.
  const looks = await card(page).locator('[data-option]:not([data-right])').evaluateAll((b) => b.map((x) => { const s = getComputedStyle(x); return [s.borderColor, s.backgroundColor, s.color, s.opacity, x.className].join(); }));
  expect(new Set(looks).size).toBe(1); expect(looks[0]).toContain('rgb(255, 255, 255)');
  await expect(card(page).locator('[data-note]')).toHaveText('આ જુઓ. હવે આને અડો!'); await expect(page.locator('main')).not.toContainText(/[0-9૦-૯✗✘❌]/);
  await card(page).locator('[data-right]').click();
  await expect(card(page).locator('[data-right]')).toHaveClass(/won/);
});

test('tracing: 70% passes, and three small tries still get "good try"', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'popat', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('lesson/ma/');
  for (let i = 0; i < 2; i++) await page.locator('[data-next]').click();
  await paint(page, 0.1); await expect(page.locator('[data-next]')).not.toHaveClass(/ready/);
  await paint(page, 0.1); await paint(page, 0.1);
  await expect(card(page).locator('[data-note]')).toHaveText('સરસ પ્રયત્ન!'); await expect(page.locator('[data-next]')).toHaveClass(/ready/);
  await card(page).locator('[data-clean]').click(); await paint(page);
  await expect(card(page).locator('[data-note]')).toHaveText('સરસ!');
});

test('one short line of writing is kept, also after a refresh', async ({ page }) => {
  await remember(page, 'popat', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('lesson/ma/'); for (let i = 0; i < 2; i++) await page.locator('[data-next]').click();
  const b = (await card(page).locator('canvas').boundingBox())!;
  await page.mouse.move(b.x + 40, b.y + 40); await page.mouse.down(); await page.mouse.move(b.x + 90, b.y + 60, { steps: 4 }); await page.mouse.up();
  await page.reload(); expect((await saved(page, 'popat')).traces.ma).toHaveLength(1);
});
test('a child who wrote no letter is not stuck at "I made this"', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'unt', { start: 'ga', done: [...LESSONS, 'me-ask'], traces: {} });
  await page.goto('./'); await page.locator('[data-main]').click(); await expect(page).toHaveURL(/stage\/1\/#made$/);
  await expect(page.locator('[data-made-empty] a')).toHaveAttribute('href', '/lesson/ga/');
  // The words are there at once, the speakers a moment later, when the phone has said that it can speak.
  await expect(page.locator('h1 + .say')).toBeVisible(); expect(await problemsOn(page, 'made, empty')).toEqual([]);
  await page.goto('./'); await expect(page.locator('[data-main]')).not.toHaveAttribute('href', /#made/);
});

test('swipe and arrows both work, and tracing does not turn the page', async ({ page }) => {
  await remember(page, 'popat', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('lesson/ma/');
  const swipe = async (from: number, to: number) => { await page.mouse.move(from, 480); await page.mouse.down(); await page.mouse.move(to, 484, { steps: 4 }); await page.mouse.up(); };
  await swipe(300, 80); await expect(card(page)).toHaveAttribute('data-card', 'see');
  await swipe(80, 300); await expect(card(page)).toHaveAttribute('data-card', 'meet');
  await page.locator('[data-next]').click(); await page.locator('[data-next]').click();
  await expect(card(page)).toHaveAttribute('data-card', 'trace');
  await paint(page, 0.3); await expect(card(page)).toHaveAttribute('data-card', 'trace');
  await page.locator('[data-back]').click(); await expect(card(page)).toHaveAttribute('data-card', 'see');
});

test('two missed cards in the first lesson: Home offers something easier', async ({ page }) => {
  await remember(page, 'mor', { start: 'words-1', done: [], traces: {} });
  await page.goto('lesson/words-1/');
  for (let i = 0; i < 5; i++) { if (await card(page).locator('[data-option]').count()) await card(page).locator('[data-option]:not([data-right])').first().click(); await page.locator('[data-next]').click(); }
  await page.goto('./'); await page.locator('[data-easier] a').click();
  await expect(card(page)).toHaveAttribute('data-card', 'meet');
  expect((await saved(page, 'mor')).start).toBe('ga');
});
test('something easier goes down one place, and what was open stays open', async ({ page }) => {
  await remember(page, 'mor', { start: 'stage-3', done: ['en-1'], easier: true, traces: {} });
  const locked = async (n: number) => { await page.goto(`stage/${n}/`); await expect(page.locator('[data-lesson-id].now')).toHaveCount(1); return page.locator('[data-lesson-id].shut').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.lessonId)); };
  const before = [await locked(1), await locked(2), await locked(3)];
  await page.goto('./'); await page.locator('[data-easier] a').click(); await expect(page).toHaveURL(/lesson\/num-1\/$/);
  expect(await saved(page, 'mor')).toMatchObject({ start: 'stage-2', top: 'stage-3', easier: false });
  expect([await locked(1), await locked(2), await locked(3)]).toEqual(before); expect(before[0]).toEqual([]); expect(before[1]).toEqual([]);
  await page.goto('./'); await expect(page.locator('[data-easier]')).toBeHidden();
});

test('locked lessons stay kind, open ones open', async ({ page }) => {
  await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('stage/1/');
  await page.locator('[data-lesson-id=ka] a').click();
  await expect(page.locator('[data-path-note]')).toHaveText('પહેલાં આ કરીએ'); await expect(page).toHaveURL(/stage\/1\/$/);
  await page.locator('[data-lesson-id=ma] a').click(); await expect(page).toHaveURL(/lesson\/ma\/$/);
});

test('end of the day: after 15 minutes at the end of a lesson, once, and the child may go on', async ({ page }) => {
  await page.addInitScript(() => { if (localStorage.length) return; localStorage.setItem('palana:last', 'mor'); localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga'], traces: {}, day: { d: new Date(Date.now() + 19_800_000).toISOString().slice(0, 10), s: 905, told: false } })); });
  await page.goto('lesson/ma/');
  await page.locator('[data-next]').click(); await expect(page.locator('[data-day]')).toBeHidden();
  for (let i = 0; i < 5; i++) await page.locator('[data-next]').click();
  await expect(page.locator('[data-day]')).toBeVisible();
  await page.locator('[data-day-more]').click(); await expect(page.locator('[data-day]')).toBeHidden();
  await page.reload(); for (let i = 0; i < 6; i++) await page.locator('[data-next]').click();
  await expect(page.locator('[data-day]')).toBeHidden();
});
test('end of the day: after 20 minutes it does not wait for the end of the lesson', async ({ page }) => {
  await page.addInitScript(() => { if (localStorage.length) return; localStorage.setItem('palana:last', 'mor'); localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga'], traces: {}, day: { d: new Date(Date.now() + 19_800_000).toISOString().slice(0, 10), s: 1205, told: false } })); });
  await page.goto('lesson/ma/'); await page.locator('[data-next]').click();
  await expect(page.locator('[data-day]')).toBeVisible();
});
test('end of the day: also in the later rounds of the kite game', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} });
  await page.goto('make/kite-game/?t=300'); await page.locator('[data-play]').click(); await expect(page.locator('[data-rule=wind]')).toBeVisible(); await expect(page.locator('[data-day]')).toBeHidden();
  await page.locator('[data-next]').click(); await page.locator('[data-guess=same]').click(); await expect(page.locator('[data-next]')).toBeVisible(); await page.locator('[data-next]').click();
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('palana:a:mor')!); s.day = { d: new Date(Date.now() + 19_800_000).toISOString().slice(0, 10), s: 905, told: false }; localStorage.setItem('palana:a:mor', JSON.stringify(s)); });
  await page.locator('[data-play]').click(); await expect(page.locator('[data-day]')).toBeVisible();
  await page.locator('[data-day-more]').click(); await page.locator('[data-play]').click(); await page.waitForTimeout(700); await expect(page.locator('[data-day]')).toBeHidden();
});
test('active time is counted on the phone, and not while nobody touches it', async ({ page }) => {
  await page.clock.install(); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  await page.goto('lesson/ma/'); await page.mouse.click(180, 400);
  await page.clock.runFor(30_000); expect((await saved(page, 'mor')).day.s).toBe(30);
  await page.clock.runFor(600_000); expect((await saved(page, 'mor')).day.s).toBeLessThanOrEqual(70);
});

test('with storage blocked the site still works', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto('./'); await page.locator('[data-main]').click(); await page.locator('[data-animal=mor] a').click();
  for (let i = 0; i < 2; i++) { await card(page).locator('[data-right]').click(); await expect(card(page)).toHaveAttribute('data-game', String(i + 2)); }
  await card(page).locator('[data-show-me]').click(); await expect(page).toHaveURL(/words-1/); await finishLesson(page);
  expect(errors).toEqual([]);
});

test('kite game: play, change a rule, predict, make it yours, show. It is still there tomorrow', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} });
  await page.goto('make/kite-game/?t=700');
  await page.locator('[data-play]').click();
  const sky = (await page.locator('[data-sky]').boundingBox())!; await page.mouse.move(sky.x + 90, sky.y + 90); await page.mouse.down(); await page.waitForTimeout(250); await page.mouse.up();
  await expect(page.locator('[data-rule=wind]')).toBeVisible();
  await page.locator('[data-rule=wind]').fill('9'); await page.locator('[data-colour="2"]').click(); await page.locator('[data-shape="1"]').click();
  await page.locator('[data-next]').click();
  await expect(page.locator('[data-guess]')).toHaveCount(3); await page.locator('[data-guess=same]').click();
  await expect(page.locator('[data-title]')).toHaveText(/તમે શું જોયું/);
  await page.locator('[data-next]').click(); await page.locator('[data-name="3"]').click(); await page.locator('[data-next]').click();
  await expect(page.locator('[data-again]')).toBeVisible(); await expect(page.locator('[data-game-name]')).toHaveText('તોફાની પવન');
  const s = await saved(page, 'mor'); expect(s.kite).toMatchObject({ wind: 9, colour: 2, shape: 1, name: 3 }); expect(s.done).toEqual(['kite']);
  await page.reload(); await page.locator('[data-play]').click(); await expect(page.locator('[data-rule=wind]')).toHaveValue('9');
});
