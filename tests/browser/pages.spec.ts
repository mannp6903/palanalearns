// The pages of Phase 2: the map, today, the stages, Help with school, the story maker and the talk maker.
import { expect, test, type Page } from './test.ts';
import { readFileSync } from 'node:fs';
import { card, pretendVoices, remember, said, saved } from './helpers.ts';
import { ALL_LESSONS, ALL_LETTERS, LESSONS, STAGE_2 } from '../../src/lib/path.ts';
import { lowestAge, type Resource } from '../../src/lib/resource-file.ts';

const resources = JSON.parse(readFileSync('src/data/resources.json', 'utf8')) as Resource[];
const at = (page: Page, time = '2026-12-24T10:00:00Z') => page.clock.setFixedTime(time);

test('map: clouds lie on places not reached, the next one shines, and a tap on a far place is kind', async ({ page }) => {
  await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} }); await page.goto('./');
  await expect(page.locator('.at-school')).toHaveClass(/now/); await expect(page.locator('.at-lake .place-cloud')).toBeVisible(); await expect(page.locator('.at-bus .place-cloud')).toBeVisible();
  await expect(page.locator('.at-home .place-cloud')).toBeHidden(); await expect(page.locator('.at-school .place-cloud')).toBeHidden();
  await page.locator('.at-lake a').click(); await expect(page).toHaveURL(/stage\/2\/$/);
  await page.locator('[data-lesson-id=num-1] a').click(); await expect(page.locator('[data-path-note]')).toHaveText('પહેલાં આ કરીએ'); await expect(page).toHaveURL(/stage\/2\/$/);
  // Stage 0 is open for everyone, always.
  await page.goto('stage/0/'); await page.locator('[data-lesson-id=safe-sad] a').click(); await expect(page).toHaveURL(/lesson\/safe-sad\/$/);
});
test('map: a child who started at English sees no clouds on the village, only on the road to the world', async ({ page }) => {
  await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} }); await page.goto('./');
  await expect(page.locator('.map .place-cloud:visible')).toHaveCount(0); await expect(page.locator('.road-strip .place-cloud')).toBeVisible(); await expect(page.locator('.at-bus')).toHaveClass(/now/);
});

test('today: learn, do, show. It starts fresh the next day, and nothing is counted or lost', async ({ page }) => {
  await pretendVoices(page); await at(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} }); await page.goto('./');
  await expect(page.locator('[data-part].done')).toHaveCount(0);
  await page.locator('[data-open=act]').click(); await expect(page.locator('[data-day-line]:visible')).toHaveCount(1); const line = await page.locator('[data-day-line]:visible p').textContent();
  await expect.poll(async () => (await said(page)).map((s) => s.text)).toContain(line);
  await page.locator('[data-mark=act]').click(); await expect(page.locator('[data-part=act]')).toHaveClass(/done/); await expect(page.locator('[data-panel]:visible')).toHaveCount(0);
  await page.locator('[data-open=show]').click(); await page.locator('[data-mark=show]').click(); await expect(page.locator('[data-all-done]')).toBeHidden();
  await page.locator('[data-learn]').click(); await expect(page).toHaveURL(/lesson\/ma\/$/);
  for (let i = 0; i < 6; i++) await page.locator('[data-next]').click(); await page.goto('./');
  await expect(page.locator('[data-part].done')).toHaveCount(3); await expect(page.locator('[data-all-done]')).toBeVisible(); await page.reload(); await expect(page.locator('[data-part].done')).toHaveCount(3);
  await at(page, '2026-12-25T10:00:00Z'); await page.goto('./'); await expect(page.locator('[data-part].done')).toHaveCount(0); await expect(page.locator('[data-all-done]')).toBeHidden();
  await page.locator('[data-open=act]').click(); expect(await page.locator('[data-day-line]:visible p').textContent()).not.toBe(line);
  expect((await saved(page, 'mor')).done).toEqual(['ga', 'ma']); await expect(page.locator('.today')).not.toContainText(/[0-9૦-૯]/);
});

test('stage 1: the part with the next lesson is open, and the poster grows to 35 letters', async ({ page }) => {
  await remember(page, 'mor', { start: 'ga', done: [...LESSONS, 'made', 'kite', 'me-ask', 'a'], traces: { ga: [[10, 10, 90, 90]], a: [[10, 10, 90, 90]] } }); await page.goto('stage/1/');
  await expect(page.locator('[data-group] [data-path]:visible')).toHaveCount(1); await expect(page.locator('[data-lesson-id=chha]')).toHaveClass(/now/); await expect(page.locator('[data-lesson-id=chha]')).toBeVisible();
  expect(JSON.parse((await page.locator('[data-poster]').getAttribute('data-letters'))!)).toHaveLength(ALL_LETTERS.length);
  await page.locator('[data-fold]').first().click(); await expect(page.locator('[data-lesson-id=ga]')).toBeVisible();
  // Also when Home sends the child to Stage 0 first, one lesson here shines, so a tap on a later lesson has something to point to.
  await page.evaluate((done) => localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done, traces: {} })), [...LESSONS, 'made', 'kite', 'a']); await page.reload();
  await expect(page.locator('[data-lesson-id].now')).toHaveAttribute('data-lesson-id', 'chha');
});
test('stage 0: the helping hand is made on paper, and then Home goes on', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} }); await page.goto('stage/0/#made'); await page.locator('[data-made-it=hand]').click();
  await expect(page.locator('[data-made-note]')).not.toBeEmpty(); expect((await saved(page, 'mor')).done).toContain('hand');
});
test('after three lessons a child meets Stage 0 once, then goes on with the letters', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga', 'ma', 'na'], traces: {} }); await page.goto('./'); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/lesson/me-ask/');
  await page.evaluate(() => localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga', 'ma', 'na', 'me-ask'], traces: {} }))); await page.reload(); await expect(page.locator('[data-main]')).toHaveAttribute('href', '/lesson/ja/');
});

test('the door: items for bigger children are behind it, it says the age aloud, and nothing older is outside @online', async ({ page }) => {
  await pretendVoices(page); await at(page);
  for (const [stage, limit] of [[0, 4], [3, 6], [4, 10], [5, 10], [6, 10], [7, 10], [8, 10]] as const) {
    await page.goto(`stage/${stage}/`); await expect(page.locator('[data-links]').first()).toBeVisible();
    const open = await page.locator('[data-link]:visible').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.link!));
    for (const id of open) expect(lowestAge(resources.find((r) => r.id === id)!) ?? 0, id).toBeLessThanOrEqual(limit);
    for (const door of await page.locator('.door').all()) {
      const before = (await said(page)).length; await door.locator('[data-door]').click(); await expect(door.locator('[data-door-panel] [data-link]:visible')).not.toHaveCount(0);
      await expect.poll(async () => (await said(page)).slice(before).map((s) => s.text).join()).toMatch(/વર્ષ|ધોરણ/);
      await door.locator('[data-door]').click(); await expect(door.locator('[data-door-panel]')).toBeHidden();
    }
  }
});

test('Help with school: choose the class, see only what fits, and a tip on how to find the class @online', async ({ page }) => {
  await pretendVoices(page); await at(page); await remember(page, 'mor', { start: 'stage-4', done: ['sci-1'], traces: {} });
  await page.goto('./'); await page.locator('[data-main]').click(); await expect(page).toHaveURL(/school\/$/); await expect(page.getByText('રોજ શાળાએ જાઓ.')).toBeVisible();
  await expect(page.locator('.numbers a')).toHaveCount(12);
  const shown = async (std: number) => { await page.goto(`school/${std}/`); await expect(page.locator('[data-link]:visible').first()).toBeVisible(); return page.locator('.class-cards [data-link]').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.link!)); };
  const one = await shown(1), five = await shown(5), nine = await shown(9);
  expect(one).toEqual(['gujarati-textbooks-std-1-to-8', 'vande-gujarat', 'khan-academy-gujarati-maths', 'g-shala-app']);
  expect(five).toContain('khan-academy-india'); expect(five).toContain('navodaya-vidyalaya'); expect(nine).toContain('gujarati-textbooks-std-9-to-12'); expect(nine).not.toContain('gujarati-textbooks-std-1-to-8');
  expect((await saved(page, 'mor')).done).toEqual(['sci-1', 'school']);
  await expect(page.locator('[data-door-panel]')).toBeHidden(); await page.locator('[data-link=gujarati-textbooks-std-9-to-12] a').click();
  await expect(page.locator('[data-tip]:visible')).toHaveCount(1); await expect(page.locator('[data-tip]:visible')).toContainText('9');
});
test('Help with school: when no link can be shown, it says so kindly @online', async ({ page, context }) => {
  await pretendVoices(page); await at(page); await page.goto('school/3/'); await context.setOffline(true); await expect(page.locator('[data-no-link] [data-when=offline]')).toBeVisible(); await expect(page.locator('[data-link]:visible')).toHaveCount(0);
});

test('story maker: choose pictures, keep it after a refresh, tell it, and save the picture', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-2', done: [...STAGE_2, 'kite'], traces: {} }); await page.goto('make/story/');
  await page.locator('[data-tab=who]').click(); await page.locator('[data-choices=who] [data-pick="1"]').click(); await page.locator('[data-tab=thing]').click(); await page.locator('[data-choices=thing] [data-pick="2"]').click();
  expect((await saved(page, 'mor')).tale[0]).toEqual([0, 1, -1, 2]); await page.reload(); await expect(page.locator('[data-choices=who] [data-pick="1"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-scene] img')).toHaveCount(3);
  for (let i = 0; i < 4; i++) await page.locator('[data-on]').click(); await expect(page.locator('[data-done-story]')).toBeVisible();
  const download = page.waitForEvent('download'); await page.locator('[data-keep]').click(); expect((await download).suggestedFilename()).toMatch(/\.png$/);
  await page.locator('[data-told]').click(); expect((await saved(page, 'mor')).done).toContain('story');
});
test('talk maker: choose lines, speak while the kite climbs, then say it at home. No microphone', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { get() { throw new Error('microphone'); } }); });
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} }); await page.goto('make/talk/?t=600');
  for (const n of [3, 2, 1]) { await expect(page.locator('[data-on]')).toBeHidden(); for (let i = 0; i < n; i++) await page.locator('section:not([hidden]) > .stack [data-choice]').nth(i).click(); await page.locator('[data-on]').click(); }
  await expect(page.locator('.lines li:visible')).toHaveCount(3 + 6 + 1);
  await page.locator('[data-start]').click(); await expect(page.locator('[data-timer]')).toBeVisible(); await expect(page.locator('[data-after]')).toBeVisible(); await expect(page.locator('[data-timer]')).toBeHidden();
  await page.locator('[data-said-it]').click(); const s = await saved(page, 'mor'); expect(s.done).toEqual(['talk']); expect(s.talk).toHaveLength(6); expect(errors).toEqual([]);
});

test('counting: each thing is counted aloud once, and a second tap does not count it again', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-2', done: [], traces: {} }); await page.goto('lesson/num-1/'); await page.locator('[data-next]').click();
  const things = card(page).locator('[data-count] button'); await things.nth(1).click(); await things.nth(1).click(); await expect(card(page).locator('[data-total]')).toHaveText('૧'); await expect(page.locator('[data-next]')).not.toHaveClass(/ready/);
  await things.nth(0).click(); await expect(card(page).locator('[data-total]')).toHaveText('૨'); await expect(page.locator('[data-next]')).toHaveClass(/ready/); expect((await said(page)).map((s) => s.text)).toEqual(expect.arrayContaining(['એક', 'બે']));
});
test('English lines are spoken in English, their meaning in Gujarati, and a wrong word order is kind', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} }); await page.goto('lesson/en-5/'); await page.locator('[data-next]').click();
  await expect(card(page)).toHaveAttribute('data-card', 'order');
  await card(page).locator('.word-button').filter({ hasText: 'cat.' }).click(); await expect(card(page).locator('.word-button.look')).toHaveText('This'); await expect(card(page).locator('[data-line]')).toBeEmpty(); await expect(card(page).locator('[data-note]')).toHaveText('આ જુઓ. હવે આને અડો!');
  for (const w of ['This', 'is', 'a', 'cat.']) await card(page).locator('.word-button').filter({ hasText: new RegExp(`^${w.replace('.', '\\.')}$`) }).click();
  await expect.poll(async () => (await said(page)).map((s) => `${s.lang} ${s.text}`)).toContain('en-US This is a cat.');
});
test('a safety lesson ends with "not your fault", a trusted adult and the right number, and shows it is not approved', async ({ page }) => {
  const calls = () => card(page).locator('a[href^="tel:"]').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
  const toSafe = async () => { do await page.locator('[data-next]').click(); while ((await card(page).getAttribute('data-card')) !== 'safe'); };
  for (const id of ['safe-body', 'safe-phone', 'safe-tease', 'safe-sad']) {
    await page.goto(`lesson/${id}/`); await expect(page.locator('.draft .pending')).toBeVisible(); await toSafe();
    if (id === 'safe-sad') { await expect(card(page)).toContainText('14416'); expect(await calls()).toEqual(['tel:14416']); await toSafe(); }
    await expect(card(page)).toContainText('તમારો વાંક નથી.'); await expect(card(page)).toContainText('જેના પર ભરોસો હોય એવા મોટાને કહો.'); await expect(card(page)).toContainText('1098'); expect(await calls()).toEqual(['tel:1098']);
  }
});
test('every lesson is on exactly one stage page', async ({ page }) => {
  const seen: string[] = []; for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { await page.goto(`stage/${n}/`); seen.push(...(await page.locator('[data-lesson-id]').evaluateAll((l) => l.map((x) => (x as HTMLElement).dataset.lessonId!)))); }
  expect(new Set(seen).size).toBe(seen.length); expect([...seen].sort()).toEqual([...ALL_LESSONS].sort());
});
test('check desk: a safety lesson needs the initials and the work of a teacher or health worker @online', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']); await page.goto('en/check/'); await page.locator('[data-who]').fill('AB'); await page.locator('[data-when]').fill('2026-12-30');
  await page.locator('[data-paste]').fill('{"links":{},"lines":{},"safety":{},"recordings":{},"facts":{},"helplines":{}}'); await page.locator('[data-tick=safety][data-id=safe-body]').check();
  await page.locator('[data-copy]').click(); await expect(page.locator('[data-message]')).toContainText('teacher or health worker'); await expect(page.locator('[data-out]')).toBeHidden();
  await page.locator('[data-safety-who]').fill('CD'); await page.locator('[name=role][value="health worker"]').check(); await page.locator('[data-copy]').click();
  const block = JSON.parse(await page.locator('[data-out]').inputValue()); expect(block.safety).toEqual({ 'safe-body': { approvedBy: 'CD', approvedOn: '2026-12-30', role: 'health worker', approvedVersion: expect.any(String) } }); expect(block.lines).toEqual({});
});
