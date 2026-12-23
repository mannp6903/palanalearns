// Shared by the browser tests and the screenshots.
import type { Page } from '@playwright/test';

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
  for (let y = 0; y <= share; y += 0.09) { await page.mouse.move(b.x + b.width * 0.06, b.y + b.height * (0.05 + y * 0.9)); await page.mouse.move(b.x + b.width * 0.94, b.y + b.height * (0.05 + y * 0.9), { steps: 5 }); }
  await page.mouse.up();
}
export const ALL_LESSONS = ['ga', 'ma', 'na', 'ja', 'words-1', 'va', 'ra', 'sa', 'da', 'words-2', 'words-3', 'ka', 'ba', 'words-4'];
