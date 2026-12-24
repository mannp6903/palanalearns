// Home on every width, from a small phone to a big computer: the names stand on their places, nothing is cut off, the picture fills the window.
import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { box, openHome as open } from './helpers.ts';
import { MAP_PLACES, project, shapeFor, VIEWS } from '../../src/three/view.ts';

const windows = [[320, 568], [320, 740], [360, 640], [360, 740], [360, 800], [412, 915], [480, 900], [699, 900], [700, 900], [768, 1024], [844, 390], [1024, 768], [1280, 800], [1366, 768], [1920, 1080], [2560, 1080], [2560, 1440]] as const;

for (const [w, h] of windows) test(`${w} x ${h}: the names stand on their places, and the picture fills the window`, async ({ page }) => {
  for (const lang of ['', 'en/']) {
    await open(page, w, h, lang || './'); const hero = await box(page, '[data-map]'), picture = await box(page, '.still img'), shape = shapeFor(w);
    expect(hero.w, 'as wide as the window').toBe(w); expect(picture.left).toBeLessThanOrEqual(0.5); expect(picture.right).toBeGreaterThanOrEqual(w - 0.5); expect(Math.abs(picture.h - hero.h)).toBeLessThan(1);
    for (const id of MAP_PLACES) {
      const at = project(shape, VIEWS[shape].spots[id]), x = w / 2 + at.x * hero.h, y = hero.top + at.y * hero.h, word = await box(page, `.at-${id} .place-word`), say = await box(page, `.at-${id} .say`);
      expect(Math.abs((word.left + say.right) / 2 - x), `${lang}${id}: beside its place`).toBeLessThan(12); expect(Math.abs(word.y - y), `${lang}${id}: over or under its place`).toBeLessThan(30);
      expect(word.left).toBeGreaterThanOrEqual(4); expect(say.right).toBeLessThanOrEqual(w - 4);
    }
    // The kite: under the top buttons, over the child, in the middle.
    const kite = await box(page, '.kite-button'), top = await box(page, '.top'), face = await box(page, '.flyer'); expect(Math.abs(kite.x - w / 2)).toBeLessThan(3); if (w < 700) expect(kite.top).toBeGreaterThanOrEqual(top.bottom - 4); expect(kite.top).toBeGreaterThan(hero.top); expect(kite.bottom).toBeLessThan(face.bottom);
    expect(await problemsOn(page, `${w} ${lang}Home`, w)).toEqual([]);
  }
});
for (const [w, h] of [[320, 568], [360, 640], [390, 844], [768, 1024], [1366, 768], [1920, 1080]] as const) test(`${w} x ${h}: a new child sees one big button at once, without scrolling`, async ({ page }) => {
  await open(page, w, h, './', false); const kite = await box(page, '.kite-button'), title = await box(page, 'h1'); expect(kite.bottom).toBeLessThan(h); expect(kite.w).toBeGreaterThan(150);
  const words = await page.locator('.title').evaluate((e) => [...e.children].filter((c) => (c as HTMLElement).offsetWidth > 1).flatMap((c) => { const q = document.createRange(); q.selectNodeContents(c); return [...q.getClientRects()].map((r) => ({ left: r.left, right: r.right, bottom: r.bottom })); }));
  expect(title.w).toBeGreaterThan(50); expect(words.length).toBeGreaterThan(0); for (const r of words) if (r.right > kite.left && r.left < kite.right && r.right - r.left > 2) expect(r.bottom, 'the kite covers no word').toBeLessThanOrEqual(kite.top + 6);
  expect(await problemsOn(page, `${w} new Home`, w)).toEqual([]);
});
test('each window gets the still picture that fits it', async ({ page }) => {
  for (const [w, name] of [[360, 'phone'], [600, 'tall'], [1280, 'wide']] as const) { await page.setViewportSize({ width: w, height: 800 }); await page.goto('./'); expect(await page.locator('.still img').evaluate((i: HTMLImageElement) => i.decode().then(() => i.currentSrc))).toContain(`still-${name}.webp`); }
});
