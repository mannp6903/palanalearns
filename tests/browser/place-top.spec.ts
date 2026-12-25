// The picture on top of every stage page: the place on the map from which the child comes.
import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { pretendVoices, remember } from './helpers.ts';

const child = { start: 'ga', done: ['ga', 'ma'], traces: {} }, STAGES = [0, 1, 2, 3, 4, 5, 6, 7, 8], PLACE = ['home', 'school', 'lake', 'bus'];

test('every stage opens with its own place, and the first lesson is on the first screen of a small phone @online', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child); await page.setViewportSize({ width: 360, height: 640 }); const seen = new Set<string>();
  for (const n of STAGES) {
    await page.goto(`stage/${n}/`); const top = page.locator('.place-top'), box = (await top.boundingBox())!; expect(box.width).toBe(360); expect(box.height).toBeGreaterThan(130);
    seen.add(await top.innerHTML());
    if (n < 4) await expect.poll(() => top.locator('img').evaluate((i: HTMLImageElement) => [i.naturalWidth > 0, i.currentSrc.replace(/.*\//, '')])).toEqual([true, `place-${PLACE[n]}-phone.webp`]); else await expect(top.locator('svg, img')).toBeVisible();
    expect((await page.locator('h1').boundingBox())!.y, `Stage ${n}: name`).toBeGreaterThan(box.y + box.height - 60);
    const first = (await page.locator('.path a:visible').first().boundingBox())!; expect(first.y + first.height, `Stage ${n}: first lesson`).toBeLessThanOrEqual(640);
  }
  expect(seen.size).toBe(STAGES.length);
});
test.describe('on a computer', () => {
  test.use({ isMobile: false, hasTouch: false, viewport: { width: 1366, height: 768 } });
  test('the wide picture reaches from edge to edge, and the way of the lessons begins on the first screen @online', async ({ page }) => {
    await pretendVoices(page); await remember(page, 'mor', child);
    for (const n of STAGES) {
      await page.goto(`stage/${n}/`); const top = page.locator('.place-top'), box = (await top.boundingBox())!; expect(box.x).toBe(0); expect(box.width).toBe(1366); expect(box.height).toBeGreaterThan(260);
      if (n < 4) await expect.poll(() => top.locator('img').evaluate((i: HTMLImageElement) => [i.naturalWidth > 0, i.currentSrc.replace(/.*\//, '')])).toEqual([true, `place-${PLACE[n]}-wide.webp`]);
      const first = (await page.locator('.path a:visible').first().boundingBox())!; expect(first.y + first.height, `Stage ${n}`).toBeLessThanOrEqual(768); expect(await problemsOn(page, `stage ${n}`, 1366)).toEqual([]);
    }
  });
});
test('a phone on its side takes the small picture, because only that one is saved for later @online', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 360 }); await page.goto('stage/2/'); await expect.poll(() => page.locator('.place-top img').evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('place-lake-phone.webp');
});
test('in a low window the picture is low too, so the lessons can be seen @online', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child);
  for (const [width, height] of [[740, 360], [1280, 600], [1093, 520]] as const) { await page.setViewportSize({ width, height });
    for (const n of STAGES) { await page.goto(`stage/${n}/`); const first = (await page.locator('.path a:visible').first().boundingBox())!; expect(first.y + 40, `Stage ${n} at ${width}x${height}`).toBeLessThanOrEqual(height); } }
});
test('the wide picture is not saved and does not come: the small one takes its place, and without both there is no broken picture @online', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 }); await page.route('**/place-*-wide.webp', (r) => r.abort()); await page.goto('stage/1/'); const img = page.locator('.place-top img');
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.currentSrc.replace(/.*\//, '')])).toEqual([960, 'place-school-phone.webp']);
  await page.route('**/place-*.webp', (r) => r.abort()); await page.goto('stage/2/'); await expect(img).toBeHidden();
});
test('without the picture there are still sky, grass and the name @online', async ({ page }) => {
  await page.route('**/village/**', (r) => r.abort()); await page.goto('stage/2/'); await expect(page.locator('h1')).toBeVisible();
  expect(await page.locator('.place-top').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('linear-gradient'); await expect(page.locator('.path a').first()).toBeVisible();
});
