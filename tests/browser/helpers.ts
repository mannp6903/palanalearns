// Shared by the browser tests and the screenshots.
import { expect, type Locator, type Page } from '@playwright/test';
import { shortest, type Board, type Dir, type Spot } from '../../src/lib/grid.ts';
import { fixed, loop } from '../fixtures/puzzles.ts';

export type Voices = 'both' | 'english' | 'none';
/** This computer has no Gujarati voice, so tests use a pretend one that writes down what it was asked to say. */
export async function pretendVoices(page: Page, voices: Voices = 'both') {
  await page.addInitScript((kind) => {
    const said: { text: string; lang: string }[] = [];
    Object.assign(window, { __said: said });
    const v = (lang: string, name: string) => ({ lang, name, localService: true, default: false, voiceURI: name }) as SpeechSynthesisVoice;
    const list = kind === 'both' ? [v('en-US', 'e'), v('gu-IN', 'g')] : kind === 'english' ? [v('en-US', 'e')] : [];
    const synth = { getVoices: () => list, cancel() {}, addEventListener() {}, speak(u: SpeechSynthesisUtterance) { said.push({ text: u.text, lang: u.lang }); setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 15); } };
    Object.defineProperty(window, 'speechSynthesis', { value: synth });
    class U { text: string; lang = ''; rate = 1; voice = null; onend = null; onerror = null; constructor(t: string) { this.text = t; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: U });
  }, voices);
}
export const said = (page: Page) => page.evaluate(() => (window as unknown as { __said: { text: string; lang: string }[] }).__said);
export async function remember(page: Page, animal: string, record: object) {
  await page.addInitScript(([a, r]) => {
    if (localStorage.getItem('palana:last')) return;
    localStorage.setItem('palana:last', a as string); localStorage.setItem(`palana:a:${a}`, JSON.stringify(r));
  }, [animal, record] as const);
}
/** Paints over the whole letter, line by line, like a finger. */
export async function paint(page: Page, share = 1) {
  const b = (await page.locator('.card:not([hidden]) canvas').boundingBox())!;
  await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down();
  for (let y = 0; y <= share; y += 0.09) { await page.mouse.move(b.x + b.width * 0.06, b.y + b.height * (0.05 + y * 0.9)); await page.mouse.move(b.x + b.width * 0.94, b.y + b.height * (0.05 + y * 0.9), { steps: 2 }); }
  await page.mouse.up();
}
/** A phone with a graphics chip that says it is fine. This computer has none, so 3D would never start here by itself. */
export const goodChip = (page: Page) => page.route(CHIP, async (r) => {
  const res = await r.fetch(), code = await res.text(), good = code.replace('swiftshader|', '').replace(/failIfMajorPerformanceCaveat:(!0|true)/, 'failIfMajorPerformanceCaveat:false');
  if (good.length === code.length) throw new Error('chip.ts looks different now. Change goodChip too.');
  await r.fulfill({ response: res, body: good });
});
/** The little program beside the page that asks for the chip (src/client/chip.ts). */
export const CHIP = /\/chip[.-][^/]*\.js$/;
/** Lets this computer draw 3D without a graphics chip, only for tests and pictures. */
export const DRAW_3D = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export const card = (page: Page) => page.locator('.card:not([hidden])');
export const saved = (page: Page, a: string) => page.evaluate((x) => JSON.parse(localStorage.getItem(`palana:a:${x}`) ?? 'null'), a);
/** Finds a program that works for the board on the screen, taps it in, and runs it. */
export async function solve(from: Locator) {
  const box = from.locator('[data-program-box]'), at = async (l: Locator) => l.evaluate((e: HTMLElement) => [+e.style.getPropertyValue('--x'), +e.style.getPropertyValue('--y')] as Spot);
  const [mode, given] = [await box.getAttribute('data-mode'), (await box.getAttribute('data-given')) ?? ''];
  const blocks: Spot[] = []; for (const t of await box.locator('.thing:not([data-goal]):not([data-who])').all()) blocks.push(await at(t));
  const board: Board = { from: await at(box.locator('[data-who]')), to: await at(box.locator('[data-goal]')), blocks };
  if (mode === 'fix') {
    const way = fixed(board, [...given] as Dir[])!, strip = box.locator('[data-steps] button');
    for (let n = 0; n < 4 && (await strip.nth(way.at).getAttribute('data-dir')) !== way.to; n++) await strip.nth(way.at).click();
  } else for (const d of mode === 'repeat' ? loop(board)! : shortest(board)!) await box.locator(`[data-arrow=${d}]`).click();
  await box.locator('[data-run]').click();
  await expect(box.locator('[data-run]')).toBeEnabled({ timeout: 9000 });
}
/** The maker "My own game", up to screen number `to` (0 = who, 5 = done). */
export async function playGame(page: Page, to: number) {
  const on = page.locator('[data-on]');
  if (to >= 1) await on.click(); if (to >= 2) await on.click(); if (to >= 3) { await on.click(); await solve(page.locator('section[data-step=test]')); }
  if (to >= 4) await on.click();
  if (to >= 5) { await page.locator('[data-was=easy]').click(); await on.click(); await solve(page.locator('section[data-step=test]')); await on.click(); await page.locator('[data-was=fun]').click(); }
}
/** A drawing like a child's: a ball, or a hill. `n` makes each one a little different. */
export async function sketch(page: Page, thing: 'ball' | 'hill', n = 0) {
  const b = (await page.locator('[data-paper]').boundingBox())!, wob = (k: number) => Math.sin(k * 12.9 + n * 7.7) * 0.02;
  const points = thing === 'ball' ? Array.from({ length: 25 }, (_, i) => [0.5 + (0.3 + wob(i)) * Math.cos(i / 4 + n), 0.5 + (0.3 + wob(i + 9)) * Math.sin(i / 4 + n)]) : [[0.12, 0.8], [0.3, 0.52], [0.48 + wob(1) * 3, 0.2], [0.68, 0.5], [0.88, 0.8], [0.12, 0.8]];
  await page.mouse.move(b.x + points[0][0] * b.width, b.y + points[0][1] * b.height); await page.mouse.down();
  for (const [x, y] of points) await page.mouse.move(b.x + x * b.width, b.y + y * b.height, { steps: 3 });
  await page.mouse.up();
}
/** "Teach the phone": `turns` drawings (6 to teach, then 5 to test). The last word says how far the next one goes. */
export async function teach(page: Page, turns: number, last: '' | 'ink' | 'ok' = '') {
  await page.locator('[data-thing=ball]').click(); await page.locator('[data-thing=hill]').click(); await page.locator('[data-begin]').click();
  const one = async (i: number) => { const thing = i % 2 ? 'hill' : 'ball'; await sketch(page, thing, i); return thing; };
  for (let i = 0; i < turns; i++) {
    const thing = await one(i); await page.locator('[data-ok]').click();
    if (i >= 6) await page.locator(`[data-was="${(await page.locator(`[data-said] [data-of=${thing}]`).count()) ? 1 : 0}"]`).click();
  }
  if (last) await one(turns); if (last === 'ok') await page.locator('[data-ok]').click();
}
/** Does what one card asks, like a child who gets it right. Returns the kind of card. */
export async function doCard(page: Page): Promise<string> {
  const now = card(page), type = (await now.getAttribute('data-card'))!;
  switch (type) {
    case 'surprise': return type;
    case 'trace': await paint(page); break;
    case 'memory': await paint(page); return type; // the child decides when it is good enough
    case 'say': case 'speak': case 'act': await now.locator('[data-said]').click(); break;
    case 'chart': for (const b of await now.locator('[data-meet]').all()) await b.click(); break;
    case 'count': for (const b of await now.locator('[data-count] button').all()) await b.click(); break;
    case 'order': {
      const words = (JSON.parse((await now.locator('[data-order]').getAttribute('data-order'))!) as [string, string][])[0][1].split(' ');
      for (const w of words) await now.locator('.word-button:enabled').filter({ hasText: new RegExp(`^${w.replace(/[.?]/g, '\\$&')}$`) }).first().click();
      await expect(now.locator('[data-line]')).toHaveText(words.join('')); break;
    }
    case 'arrows': await solve(now); break;
    case 'type': await now.locator('[data-type]').fill((await now.locator('[data-target]').textContent())!.trim()); break;
    case 'tell': case 'safe': return type; // only to read or hear
    default: await now.locator(type === 'meet' || type === 'see' || type === 'sign' || type === 'english' ? '[data-meet]' : '[data-right]').first().click();
  }
  await expect(page.locator('[data-next]')).toHaveClass(/ready/);
  return type;
}
export async function finishLesson(page: Page) {
  for (let i = 0; i < 9; i++) { if (await doCard(page) === 'surprise') return; await page.locator('[data-next]').click(); }
  throw new Error('The lesson did not end');
}

/** Opens Home in a window of this size, for a child who has done two letters, or for a new child. The still picture is there. */
export async function openHome(page: Page, w: number, h: number, address = './', known = true) {
  await pretendVoices(page); if (known) await remember(page, 'mor', { start: 'ga', done: ['ga', 'ma'], traces: {} });
  await page.setViewportSize({ width: w, height: h }); await page.goto(address); await page.locator('.still img').evaluate((i: HTMLImageElement) => i.decode());
}
/** Where something stands on the page (px from the top left corner of the page). */
export const box = (page: Page, s: string) => page.locator(s).evaluate((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 + scrollY, w: r.width, h: r.height }; });
