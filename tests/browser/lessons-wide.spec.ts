// The lessons on a tablet, on a computer and on a phone that lies on its side.
import { readFileSync } from 'node:fs';
import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { pretendVoices, remember } from './helpers.ts';
import { ALL_LESSONS } from '../../src/lib/path.ts';

test.use({ isMobile: false, hasTouch: false, viewport: { width: 1366, height: 768 } });
const share = <T>(list: T[], n: number) => Array.from({ length: n }, (_, i) => list.filter((_, j) => j % n === i));
/** A tablet, a small and a usual laptop with the bars of the browser, a big screen, a laptop with the page zoomed to 125%, two phones on their side. */
const SIZES = [[820, 1180], [1024, 600], [1366, 650], [1920, 1080], [1093, 520], [740, 360], [640, 360]] as const;
const child = { start: 'ga', done: [...ALL_LESSONS], traces: {} };

share(ALL_LESSONS.flatMap((id) => [`lesson/${id}/`, `en/lesson/${id}/`]), 8).forEach((pages, i) => test(`every card fits on a tablet and on a computer, also after an answer (${i + 1} of 8) @online`, async ({ page }) => {
  test.setTimeout(60_000); await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = [];
  for (const p of pages) {
    const words = JSON.parse(readFileSync(`src/i18n/${p.startsWith('en/') ? 'en' : 'gu'}.json`, 'utf8')) as Record<string, string>;
    // These come only after drawing or after a program has run, so they are written on the card here. All others come from real taps.
    const later = Object.fromEntries(Object.entries({ trace: ['yes.2', 'try.good'], memory: ['do.compare'], arrows: ['try.wall', 'try.more'] }).map(([k, v]) => [k, v.map((x) => words[x]!)]));
    await page.goto(p);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      problems.push(...(await page.evaluate(([where, hints]) => {
        const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[], out: string[] = [];
        for (const c of cards) {
          for (const x of cards) x.hidden = x !== c;
          const note = c.querySelector<HTMLElement>('[data-note]'), tap = (b?: Element | null) => (b as HTMLElement | null | undefined)?.click(), n = `${where} card ${cards.indexOf(c) + 1} (${c.dataset.card ?? 'game'})`;
          const look = () => {
            const next = document.querySelector('[data-next]')!.getBoundingClientRect(); if (next.bottom > innerHeight || document.documentElement.scrollHeight > innerHeight) out.push(`${n}: Next is out of sight`);
            const over = Math.max(box.scrollHeight - box.clientHeight, note ? Math.round(note.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom) : 0); if (over > 1) out.push(`${n}: ${over}px too tall with "${note?.textContent ?? ''}"`);
            if (box.scrollWidth > box.clientWidth + 1) out.push(`${n}: too wide`);
          };
          for (const a of c.getAnimations({ subtree: true })) a.finish(); look(); if (c.classList.contains('card-game')) continue;
          for (const h of hints[c.dataset.card!] ?? []) { note!.textContent = h; look(); }
          tap(c.querySelector('[data-option]:not([data-right])')); look();
          for (const b of c.querySelectorAll('[data-option][data-right]')) { tap(b); look(); }
          tap(c.querySelector('[data-said]')); look();
        }
        return out;
      }, [`${p} at ${width}x${height}`, later] as const)));
    }
  }
  expect(problems.slice(0, 40)).toEqual([]);
}));

// Lessons that together have every kind of card.
const KINDS = ['ga', 'ja', 'words-2', 'nna', 'bara-i', 'bara-all', 'num-4', 'num-5', 'num-6', 'num-7', 'story-3', 'en-2', 'en-5', 'en-8', 'me-ask', 'safe-body', 'safe-phone', 'sci-1', 'tool-1', 'safe-fake', 'code-1', 'code-2', 'ai-3', 'next-4'];
test('on a computer the question stands on the left and the big answers beside it @online', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = []; let beside = 0;
  for (const id of KINDS) {
    await page.goto(`lesson/${id}/`);
    const seen = await page.evaluate((id) => {
      const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[], out: string[] = []; let n = 0; const r = (e: Element) => e.getBoundingClientRect();
      for (const c of cards) {
        for (const x of cards) x.hidden = x !== c;
        const where = `${id} card ${cards.indexOf(c) + 1} (${c.dataset.card ?? 'game'})`, answers = c.querySelector<HTMLElement>('[data-options]');
        const thing = c.querySelector(':scope > :is(.scene, .hear, .message, .letter, .read-word, .things, .sum)'), words = c.querySelector('.ask')!, scene = c.querySelector('.scene');
        if (answers && thing) { n++; if (r(thing).right > r(answers).left) out.push(`${where}: the answers do not stand beside the question`); }
        if (!answers && scene) { const text = c.dataset.card === 'tell' ? words : c.querySelector('.say-card > :not(.scene), .safe ul'); n++; if (!text || r(scene).right > r(text).left) out.push(`${where}: the words do not stand beside the picture`); if (r(scene).width < 380) out.push(`${where}: a small picture (${Math.round(r(scene).width)}px)`); }
        for (const o of c.querySelectorAll('.option')) if (r(o).width < 120) out.push(`${where}: a small answer (${Math.round(r(o).width)}px)`);
        const parts = [...c.querySelectorAll('a, button, p, h2, li, .scene, canvas')].filter((e) => (e as HTMLElement).offsetParent && r(e).width).map(r), wide = Math.max(...parts.map((p) => p.right)) - Math.min(...parts.map((p) => p.left)); if (wide > 1200) out.push(`${where}: ${Math.round(wide)}px wide`);
      }
      return { out, n };
    }, id); problems.push(...seen.out); beside += seen.n;
  }
  expect(problems).toEqual([]); expect(beside).toBeGreaterThan(40);
});
// A phone on its side with all the bars of its browser is only about 290px high. Then a card may scroll, but the child must see that there is an answer.
test('a very low phone on its side: every answer can be seen at once', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 290 }); await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = [];
  for (const id of KINDS) { await page.goto(`lesson/${id}/`); problems.push(...(await page.evaluate((id) => {
    const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[], out: string[] = [];
    for (const c of cards) { for (const x of cards) x.hidden = x !== c; for (const a of c.getAnimations({ subtree: true })) a.finish(); const end = box.getBoundingClientRect().bottom;
      for (const o of c.querySelectorAll('[data-option], [data-said], canvas')) { const r = o.getBoundingClientRect(); if (Math.min(r.height, 40) > end - r.top) out.push(`${id} card ${cards.indexOf(c) + 1} (${c.dataset.card ?? 'game'}): only ${Math.round(end - r.top)}px of an answer`); } }
    return out; }, id))); }
  expect(problems).toEqual([]);
});
/** The styles as a browser from before spring 2023 reads them: it does not know rules inside rules ("&") and leaves them out. */
const asOldBrowser = (css: string) => {
  for (let at = css.search(/@supports selector\(&\)\s*\{/); at >= 0; at = css.search(/@supports selector\(&\)\s*\{/)) { let i = css.indexOf('{', at) + 1; for (let open = 1; open; i++) open += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0; css = css.slice(0, at) + css.slice(i); }
  for (let before = ''; before !== css;) { before = css; css = css.replace(/&[^{};]*\{[^{}]*\}/g, ''); }
  return css;
};
for (const [width, height] of [[740, 360], [820, 1180], [1366, 768]] as const) test(`an old browser at ${width}x${height}: a card may look plainer, but nothing lies over anything`, async ({ page }) => {
  await page.route('**/*.css', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: asOldBrowser(await a.text()) }); });
  await page.setViewportSize({ width, height }); await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = [];
  for (const id of KINDS) { await page.goto(`lesson/${id}/`); problems.push(...(await page.evaluate((id) => {
    const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[], out: string[] = [];
    if (document.querySelector('[data-next]')!.getBoundingClientRect().bottom > innerHeight) out.push(`${id}: Next is out of sight`);
    for (const c of cards) { for (const x of cards) x.hidden = x !== c; for (const a of c.getAnimations({ subtree: true })) a.finish(); box.scrollTop = 0; const n = `${id} card ${cards.indexOf(c) + 1} (${c.dataset.card ?? 'game'})`;
      const parts = [...c.querySelectorAll<HTMLElement>('h2, .say, .scene, .message p, .letter, .read-word, canvas, input, li, .board, .word-button, [data-option], [data-said], [data-arrow], [data-run]')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width), top = box.getBoundingClientRect().top;
      for (const [i, a] of parts.entries()) { const p = a.getBoundingClientRect(); if (p.top < top - 1) out.push(`${n}: something sticks out above`);
        for (const b of parts.slice(i + 1)) { const q = b.getBoundingClientRect(); if (!a.contains(b) && Math.min(p.right, q.right) - Math.max(p.left, q.left) > 6 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6) out.push(`${n}: "${b.className || b.tagName}" lies over "${a.className || a.tagName}"`); } } }
    return out; }, id))); }
  expect(problems.slice(0, 30)).toEqual([]);
});
// 360px at 200%, 150% and 125%
for (const [width, height] of [[180, 370], [240, 493], [288, 592]] as const) test(`a phone with the page zoomed (${width}px wide): Back, Next and the numbers for help stay in sight and can be tapped`, async ({ page }) => {
  await page.setViewportSize({ width, height }); await pretendVoices(page); await remember(page, 'mor', child); await page.goto('lesson/ma/'); await page.locator('[data-next]').evaluate((b: HTMLElement) => b.click());
  for (const arrow of ['[data-back]', '[data-next]']) { const b = (await page.locator(arrow).boundingBox())!; expect(b.x, arrow).toBeGreaterThanOrEqual(0); expect(b.x + b.width, arrow).toBeLessThanOrEqual(width); expect(b.y + b.height, arrow).toBeLessThanOrEqual(height); expect(Math.min(b.width, b.height), arrow).toBeGreaterThanOrEqual(48); }
  for (const p of ['help/', 'en/help/']) { await page.goto(p); const parts = page.locator('.lines :is(b, .call, .say)'); expect(await parts.count()).toBeGreaterThanOrEqual(9);
    for (const part of await parts.all()) { const b = (await part.boundingBox())!; expect(b.x, p).toBeGreaterThanOrEqual(0); expect(b.x + b.width, p).toBeLessThanOrEqual(width); } }
});
for (const [width, height] of [[1366, 768], [820, 1180], [780, 360]] as const) test(`buttons and speakers on every kind of card at ${width}x${height} @online`, async ({ page }) => {
  test.setTimeout(60_000); await page.setViewportSize({ width, height }); await pretendVoices(page); await remember(page, 'mor', child); const problems: string[] = [];
  for (const id of KINDS) {
    await page.goto(`lesson/${id}/`); const n = await page.locator('.cards > .card').count();
    for (let i = 0; i < n; i++) { await page.evaluate((i) => [...document.querySelectorAll<HTMLElement>('.cards > .card')].forEach((c, k) => { c.hidden = k !== i; if (k === i) for (const a of c.getAnimations({ subtree: true })) a.finish(); }), i); problems.push(...(await problemsOn(page, `${id} card ${i + 1}`, width))); }
  }
  expect(problems).toEqual([]);
});
test('a tablet that is turned while a child writes: the line stays under the finger', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 }); await pretendVoices(page); await remember(page, 'mor', child); await page.goto('lesson/words-1/');
  const paper = page.locator('.card-memory:not([hidden]) [data-paper]'); while (!(await paper.count())) await page.locator('[data-next]').click();
  await page.waitForTimeout(400); await page.setViewportSize({ width: 1180, height: 820 }); await page.waitForTimeout(100);
  const b = (await paper.boundingBox())!, x = b.x + b.width * 0.8, y = b.y + b.height * 0.15; const dark = () => paper.evaluate((c: HTMLCanvasElement) => { const q = c.getContext('2d')!.getImageData(Math.round(c.width * 0.75), Math.round(c.height * 0.12), Math.round(c.width * 0.1), Math.round(c.height * 0.06)).data; let n = 0; for (let i = 0; i < q.length; i += 4) if (q[i + 3]! > 200) n++; return n; });
  const before = await dark(); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 4, y); await page.mouse.move(x - 6, y + 2); await page.mouse.up(); expect(await dark()).toBeGreaterThan(before + 20);
});
