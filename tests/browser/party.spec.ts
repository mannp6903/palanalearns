// The celebration at the end of a stage (design of 24 December 2026, part 3): when it comes, what it shows, and that it is never in the way.
// Here without 3D, as on a weak phone. In 3D: party-3d.spec.ts.
import { expect, test, type Page } from './test.ts';
import { finishedStages, STAGE_0, STAGES, stepsFor } from '../../src/lib/path.ts';
import { roofs } from '../../src/three/view.ts';
import { problemsOn } from './controls.ts';
import { finishLesson, pretendVoices, remember, said, saved } from './helpers.ts';

const path = stepsFor('ga'), upTo = (id: string) => path.slice(0, path.indexOf(id)), zero = [...STAGE_0, 'hand'];
const board = (page: Page) => page.locator('[data-board]'), next = (page: Page) => page.locator('[data-on]'), main = (page: Page) => page.locator('[data-main]');
const all = (n: string) => STAGES[n]!.flatMap((g) => g.steps);

test('finishing a stage: the kite leads to the celebration once, and then on', async ({ page }) => {
  const child = { start: 'ga', done: upTo('story'), traces: {} } as const; expect(finishedStages({ ...child, done: [...child.done] })).toEqual([1]);
  await pretendVoices(page); await remember(page, 'mor', child);
  await page.goto('./'); await expect(main(page)).toHaveAttribute('href', /\/party\/$/); await expect(page.locator('[data-kite-pic]')).toBeVisible();
  await main(page).tap(); await expect(page).toHaveURL(/\/party\/$/); await expect(board(page).locator('h1')).toBeVisible(); await expect(board(page).locator('[data-stage="1"]')).toBeVisible(); await expect(board(page).locator('[data-stage]:visible')).toHaveCount(1);
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(1); expect((await saved(page, 'mor')).party).toContain(1);
  const to = await next(page).getAttribute('href'); expect(to).not.toMatch(/party/); await next(page).tap(); await expect(page).toHaveURL(new RegExp(`${to}$`));
  await page.goto('./'); await expect(main(page)).toHaveAttribute('href', to!);
});
test('the last lesson of a stage leads straight to it', async ({ page }) => {
  await pretendVoices(page); const lessons = all('2'), id = [...lessons].reverse().find((s) => path.includes(s))!;
  await remember(page, 'mor', { start: 'ga', done: [...path.slice(0, path.indexOf('en-1')).filter((s) => s !== id), ...zero], traces: {}, party: [0, 1] });
  await page.goto(`lesson/${id}/`); await finishLesson(page); await expect(page.locator('[data-finish]')).toHaveAttribute('href', /\/party\/$/);
  await page.locator('[data-finish]').tap(); await expect(board(page).locator('[data-stage="2"]')).toBeVisible();
});
test('several stages at once: only the highest is celebrated, and none of them comes later', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: [...path.slice(0, path.indexOf('sci-1')), ...zero], traces: {} });
  await page.goto('party/'); await expect(board(page).locator('[data-stage="3"]')).toBeVisible(); expect((await saved(page, 'mor')).party.sort()).toEqual([0, 1, 2, 3]);
  await page.goto('./'); await expect(main(page)).not.toHaveAttribute('href', /party/);
});

const brave = { start: 'ga', done: [...STAGE_0], traces: {}, party: [1] };
test('something made by hand ends a stage: after "well done" the celebration opens by itself', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', brave); await page.goto('stage/0/#made'); await page.locator('[data-made-it=hand]').click();
  await expect(page.locator('[data-made-note]')).not.toBeEmpty(); await expect(page).toHaveURL(/\/party\/$/, { timeout: 6000 }); await expect(board(page).locator('[data-stage="0"]')).toBeVisible();
});
test('it does not pull a child away who touches the page, or who hears "enough for today"', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', brave); await page.goto('stage/0/#made'); await page.locator('[data-made-it=hand]').click(); await page.locator('h1').click(); await page.waitForTimeout(2600); await expect(page).toHaveURL(/stage\/0/);
  // Next time Home's kite leads there. Here again, now after 15 minutes.
  await page.evaluate((b) => { const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; localStorage.setItem('palana:a:mor', JSON.stringify({ ...b, day: { d: day, s: 1000, told: false } })); }, brave);
  await page.reload(); await page.locator('[data-made-it=hand]').click(); await expect(page.locator('[data-day]')).toBeVisible(); await page.waitForTimeout(2600); await expect(page).toHaveURL(/stage\/0/);
  await page.goto('./'); await expect(main(page)).toHaveAttribute('href', /party/);
});
test('the page of the stage shows it again, and that changes nothing', async ({ page }) => {
  await pretendVoices(page); const child = { start: 'ga', done: [...upTo('story'), 'made', ...zero], traces: {}, party: [0, 1] }; await remember(page, 'mor', child);
  await page.goto('stage/2/'); await expect(page.locator('[data-party-again]')).toBeHidden();
  await page.goto('stage/1/'); await expect(page.locator('[data-party-again]')).toBeVisible(); await page.locator('[data-party-again] a').click();
  await expect(page).toHaveURL(/party\/\?stage=1$/); await expect(board(page).locator('[data-stage="1"]')).toBeVisible(); expect((await saved(page, 'mor')).party).toEqual([0, 1]);
});
test('opened without a reason, or with a wrong number: no stage is named, nothing is saved, and "next" leads on', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  for (const address of ['party/', 'party/?stage=99', 'party/?stage=x']) {
    await page.goto(address); await expect(board(page).locator('h1')).toBeVisible(); await expect(board(page).locator('[data-stage]:visible')).toHaveCount(0); await expect(next(page)).toHaveAttribute('href', /lesson\/ma\/$/); expect((await saved(page, 'mor')).party ?? []).toEqual([]);
  }
});
test('the places on the map are painted for the next lesson, not for the celebration', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: [...path.slice(0, path.indexOf('en-1')), ...zero], traces: {} }); await page.goto('./'); await expect(main(page)).toHaveAttribute('href', /party/); await expect(page.locator('[data-place="3"]')).toHaveClass(/now/);
});

const finished = { start: 'ga', done: [...path, ...zero], traces: {}, party: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
for (const lang of ['', 'en/']) for (const [w, h] of [[360, 640], [320, 568], [180, 320], [240, 740], [740, 360], [800, 290], [820, 1180], [1366, 768], [2560, 700]] as const) test(`celebration ${lang || 'gu/'} ${w}x${h}: words and "next" in sight, nothing cut off, the kite free`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'hathi', finished); await page.setViewportSize({ width: w, height: h }); await page.goto(`${lang}party/?stage=5`);
  await expect(next(page)).toBeInViewport({ ratio: 1 }); if (w < 200) return; // four buttons of 48px cannot stand beside each other in such a window, on any page
  expect(await problemsOn(page, `${lang}party ${w}x${h}`, w)).toEqual([]); if (h < 340 || w < 300) return; // a very small window: the words matter more than the picture
  await page.waitForTimeout(4200); // the kite has come up
  const [kite, words] = [(await page.locator('.party-kite .kite').boundingBox())!, (await board(page).boundingBox())!];
  expect(kite.y).toBeGreaterThan(-2); expect(kite.y + kite.height * 0.72 < words.y || words.x + words.width < kite.x, `the board (${words.x},${words.y}) does not cover the kite (${kite.x},${kite.y})`).toBe(true); await expect(board(page).locator('h1')).toBeInViewport({ ratio: 1 });
});
// "Never kites near roofs": not while it waits, not on its way up, not in its loop, not at rest.
for (const [w, h] of [[320, 568], [360, 640], [412, 915], [600, 960], [740, 360], [820, 1180], [1366, 768], [1920, 1080]] as const) test(`the drawn kite never comes before a roof, at no moment: ${w}x${h}`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'hathi', finished); await page.setViewportSize({ width: w, height: h }); await page.goto('party/?stage=1'); await expect(page.locator('[data-party]')).toHaveClass(/\bgo\b/);
  expect(await page.evaluate((all) => {
    const hero = document.querySelector<HTMLElement>('[data-party]')!, place = document.querySelector<HTMLElement>('.party-kite')!, bad = new Map<string, number>();
    const look = (when: string) => {
      const box = hero.getBoundingClientRect(), middle = box.left + box.width / 2;
      for (const path of place.querySelectorAll<SVGPathElement>('.kite path')) {
        const m = path.getScreenCTM()!, long = path.getTotalLength(); let deep = 0;
        for (let i = 0; i <= 40; i++) { const p = path.getPointAtLength((long * i) / 40).matrixTransform(m), x = (p.x - middle) / box.height, y = (p.y - box.top) / box.height; for (const r of all) deep = Math.max(deep, Math.min(y - r.top, x - r.left, r.right - x) * box.height); }
        if (deep > 1) bad.set(when, Math.max(bad.get(when) ?? 0, Math.round(deep)));
      }
    };
    for (const up of [0, 0.5, 1]) {
      place.style.setProperty('--up', String(up)); hero.classList.remove('go'); look(`height ${up}, before it starts`); hero.classList.add('go');
      const moves = document.getAnimations(); for (let t = 0; t <= 9; t += 0.1) { for (const a of moves) { a.pause(); a.currentTime = t * 1000; } look(`height ${up}, ${t < 2 ? 'on its way up' : t < 3.8 ? 'in its loop' : 'at rest'}`); }
    }
    return [...bad].map(([k, v]) => `${k}: ${v}px over a roof`);
  }, roofs(w < 700 ? 'tall' : 'wide'))).toEqual([]);
});
test('less movement wanted: nothing moves, and the kite is up already', async ({ page }) => {
  await pretendVoices(page); await page.emulateMedia({ reducedMotion: 'reduce' }); await remember(page, 'hathi', finished); await page.goto('party/?stage=1'); await expect(next(page)).toBeVisible(); await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0); const y = (await page.locator('.party-kite .kite').boundingBox())!.y; await page.waitForTimeout(900); expect((await page.locator('.party-kite .kite').boundingBox())!.y).toBe(y);
});
test('it plays once and then rests', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'hathi', finished); await page.goto('party/?stage=1'); await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(5);
  await page.waitForTimeout(9500); expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect!.getComputedTiming().iterations !== Infinity).length)).toBe(0);
});
