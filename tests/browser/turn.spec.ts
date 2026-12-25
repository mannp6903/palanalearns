// A model on a lesson card that a child turns with a finger (design of 24 December 2026, part 3). Here the computer draws 3D.
import { expect, test, type Page } from './test.ts';
import { card, DRAW_3D, goodChip, pretendVoices, remember, said } from './helpers.ts';

test.describe.configure({ mode: 'default' });
test.use({ launchOptions: { args: DRAW_3D } });
const child = { start: 'ga', done: ['ga', 'ma'], traces: {} };
/** Everything that belongs to the models: their code and their files. */
const files = (page: Page) => { const seen: string[] = []; page.on('request', (r) => { if (/\/models\/|\/(model|turn)\.[^/]*\.js$/.test(r.url())) seen.push(r.url()); }); return seen; };
const model = (page: Page) => card(page).locator('.model'), canvas = (page: Page) => card(page).locator('.model canvas');
const at = async (page: Page) => Number(await model(page).getAttribute('data-at'));
const open = async (page: Page, lesson: string, n = 0, query = '?3d=keep') => { await pretendVoices(page); await remember(page, 'mor', child); await page.goto(`lesson/${lesson}/${query}`); for (let i = 0; i < n; i++) await page.locator('[data-next]').click(); };
const in3d = /in-3d/;
/** A finger that goes over the model. */
async function drag(page: Page, x: number, y = 0) {
  const b = (await canvas(page).boundingBox())!, [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
  await page.mouse.move(cx - x / 2, cy - y / 2); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(cx - x / 2 + (x * i) / 6, cy - y / 2 + (y * i) / 6); await page.mouse.up();
}

test('a finger turns the model: the card stays, and nothing is said', async ({ page }) => {
  await open(page, 'ga'); await expect(model(page)).toHaveClass(in3d); await page.waitForTimeout(3200); // the small swing at the start is over
  const before = await at(page), words = (await said(page)).length; await drag(page, 120);
  expect(await at(page)).toBeGreaterThan(before + 40);
  await expect(card(page)).toHaveAttribute('data-card', 'meet'); expect((await said(page)).length).toBe(words); await expect(page.locator('[data-next]')).not.toHaveClass(/ready/);
  // Turned the other way too, and the finger may leave the model.
  const there = await at(page); await drag(page, -200); expect(await at(page)).toBeLessThan(there - 40); await expect(card(page)).toHaveAttribute('data-card', 'meet');
});
/** A real finger, not a mouse: after a pull a phone sends no click. */
async function finger(page: Page, dx: number, dy: number) {
  const b = (await canvas(page).boundingBox())!, x = b.x + b.width / 2 - dx / 2, y = b.y + b.height / 2 - dy / 2, phone = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', i = 0) => phone.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }] });
  await send('touchStart'); for (let i = 1; i <= 8; i++) { await send('touchMove', i); await page.waitForTimeout(16); } await send('touchEnd'); await phone.detach();
}
test('after a finger has turned the model, the next tap on the word speaks at once', async ({ page }) => {
  await open(page, 'ga'); await expect(model(page)).toHaveClass(in3d); await page.waitForTimeout(3200);
  for (const [dx, dy] of [[140, 0], [0, 60]] as const) { // turned, or the page moved
    const before = await at(page); await finger(page, dx, dy); if (dx) expect(await at(page)).toBeGreaterThan(before + 40); const words = (await said(page)).length;
    await page.waitForTimeout(300); await card(page).locator('.big-word').tap(); await expect.poll(async () => (await said(page)).length, { message: `after a pull of ${dx}, ${dy}` }).toBeGreaterThan(words);
  }
});
test('a tap on the model says the word, as on the drawn picture', async ({ page }) => {
  await open(page, 'ga'); await expect(model(page)).toHaveClass(in3d); const words = (await said(page)).length;
  await canvas(page).click(); await expect(page.locator('[data-next]')).toHaveClass(/ready/); expect((await said(page)).length).toBeGreaterThan(words);
  await card(page).locator('.big-pic').press('Enter'); expect((await said(page)).length).toBeGreaterThan(words + 1);
});
test('a swipe beside the model still changes the card, and a finger can still move the page up and down', async ({ page }) => {
  await open(page, 'ga'); await expect(model(page)).toHaveClass(in3d);
  expect(await canvas(page).evaluate((c) => getComputedStyle(c).touchAction)).toBe('pan-y');
  const b = (await card(page).locator('h2').boundingBox())!; await page.mouse.move(b.x + b.width - 10, b.y + 10); await page.mouse.down(); await page.mouse.move(b.x + 20, b.y + 14, { steps: 5 }); await page.mouse.up();
  await expect(card(page)).toHaveAttribute('data-card', 'see');
});
test('leaving the card while the model still loads: it never comes on another card, and it is there when the child comes back', async ({ page }) => {
  let go = () => {}; const wait = new Promise<void>((ok) => { go = ok; }); await page.route(/\/models\/galudiyu\.glb$/, async (r) => { await wait; await r.continue(); });
  const asked = page.waitForRequest(/galudiyu\.glb/); await open(page, 'ga'); await asked; await page.locator('[data-next]').click(); go(); await page.waitForTimeout(700);
  await expect(page.locator('.model.in-3d')).toHaveCount(0); await expect(card(page)).toHaveAttribute('data-card', 'see');
  await page.locator('[data-back]').click(); await expect(model(page)).toHaveClass(in3d); await expect(page.locator('.model canvas')).toHaveCount(1);
});
test('nothing is drawn on a card without a model, or in a page that cannot be seen', async ({ page }) => {
  await page.addInitScript(() => { const w = window as unknown as { drawn: number }; w.drawn = 0; const p = WebGL2RenderingContext.prototype, one = p.drawElements; p.drawElements = function (...a) { w.drawn++; return one.apply(this, a); }; });
  const drawn = () => page.evaluate(() => (window as unknown as { drawn: number }).drawn);
  await open(page, 'ga'); await expect(model(page)).toHaveClass(in3d); await expect.poll(drawn).toBeGreaterThan(5);
  await page.locator('[data-next]').click(); await page.waitForTimeout(200); const n = await drawn(); await page.waitForTimeout(700); expect(await drawn()).toBe(n);
});

test('the finger moves the sun, and the child\'s own animal casts the shadow', async ({ page }) => {
  const seen = files(page); await open(page, 'sci-2'); const n = await page.locator('[data-card]').evaluateAll((all) => all.findIndex((c) => c.querySelector('[data-model=shadow][data-own]')));
  await expect(page.locator('.model.in-3d')).toHaveCount(0); expect(seen.filter((u) => u.includes('/models/'))).toEqual([]); // the guess comes first
  for (let i = 0; i < n; i++) await page.locator('[data-next]').click();
  await expect(model(page)).toHaveClass(in3d); expect(seen.some((u) => u.includes('mor.glb'))).toBe(true); await page.waitForTimeout(400);
  await drag(page, 200); const evening = await at(page); await drag(page, -240); expect(await at(page)).toBeLessThan(evening - 0.5); await expect(card(page).locator('[data-model=shadow]')).toHaveCount(1);
});
test('a model in a picture takes the place of the drawn thing only', async ({ page }) => {
  await open(page, 'code-1'); const n = await page.locator('[data-card]').evaluateAll((all) => all.findIndex((c) => c.querySelector('[data-model=robot]'))); for (let i = 0; i < n; i++) await page.locator('[data-next]').click();
  await expect(model(page)).toHaveClass(in3d); await expect(card(page).locator('.scene svg')).toBeVisible(); await expect.poll(() => card(page).locator('.scene .piece').evaluate((e) => getComputedStyle(e).opacity)).toBe('0');
  const [box, scene] = [(await canvas(page).boundingBox())!, (await card(page).locator('.scene').boundingBox())!]; expect(box.x).toBeGreaterThanOrEqual(scene.x - 1); expect(box.x + box.width).toBeLessThanOrEqual(scene.x + scene.width + 1); expect(box.y + box.height).toBeLessThanOrEqual(scene.y + scene.height + 1);
});

test('the drawn picture stays: no 3D chip, 3D switched off on Home, or less movement wanted', async ({ page }) => {
  const seen = files(page); await open(page, 'ga', 0, ''); await page.waitForTimeout(900); await expect(model(page)).not.toHaveClass(in3d); await expect(model(page).locator('svg')).toBeVisible(); expect(seen.filter((u) => /models|model\./.test(u))).toEqual([]);
  await page.evaluate(() => localStorage.setItem('palana:3d', 'off')); await page.reload(); await goodChip(page); await page.goto('lesson/ga/'); await page.waitForTimeout(900); await expect(model(page)).not.toHaveClass(in3d);
  await page.evaluate(() => localStorage.removeItem('palana:3d')); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.reload(); await page.waitForTimeout(900); await expect(model(page)).not.toHaveClass(in3d); expect(seen.filter((u) => /models|model\./.test(u))).toEqual([]);
  // And the other way round: with a good chip and nothing switched off, it comes by itself.
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.reload(); await expect(model(page)).toHaveClass(in3d);
});
test('a model file that does not come leaves the drawn picture, and the lesson goes on', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); await page.route(/\.glb$/, (r) => r.abort());
  await open(page, 'ga'); await page.waitForTimeout(800); await expect(model(page)).not.toHaveClass(in3d); await expect(model(page).locator('svg')).toBeVisible();
  await card(page).locator('.big-pic').click(); await expect(page.locator('[data-next]')).toHaveClass(/ready/); expect(errors).toEqual([]); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBeNull();
});
test('too slow: the drawn picture comes back, and the phone remembers it for Home too', async ({ page }) => {
  await goodChip(page); await page.addInitScript(() => { window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 45); window.cancelAnimationFrame = (n) => clearTimeout(n); });
  await open(page, 'ga', 0, ''); await expect(model(page)).toHaveClass(in3d); await expect(model(page)).not.toHaveClass(in3d, { timeout: 12_000 }); await expect(model(page).locator('svg')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('palana:3d'))).toBe('slow');
});
test('every model comes on its card, light enough for a phone', async ({ page }) => {
  test.setTimeout(90_000); await pretendVoices(page); await remember(page, 'hathi', child);
  const cards = [['ga', 'galudiyu'], ['ma', 'magar'], ['va', 'vahan'], ['da', 'dado'], ['ba', 'batak'], ['pa', 'patang'], ['ha', 'hathi'], ['ya', 'yaan'], ['bha', 'bhamardo'], ['ddha', 'dhol'], ['ksha', 'riksha'], ['bara-uu', 'kutro'], ['en-2', 'biladi'], ['sci-1', 'bowl'], ['sci-2', 'shadow'], ['sci-5', 'bridge'], ['tool-4', 'computer'], ['ai-1', 'robot'], ['next-1', 'signpost'], ['next-2', 'signpost']];
  for (const [lesson, name] of cards) {
    await page.goto(`lesson/${lesson}/?3d=keep`); const box = page.locator(`[data-model=${name}]`).first(); await expect(box, lesson).toHaveCount(1);
    for (let i = 0; i < 9 && !(await box.isVisible()); i++) await page.locator('[data-next]').click();
    await expect(box, `${lesson} ${name}`).toHaveClass(in3d); const n = Number(await box.getAttribute('data-triangles')); expect(n, name).toBeGreaterThan(300); expect(n, name).toBeLessThan(25_000);
  }
});
