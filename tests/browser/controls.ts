// The design rules for every button and every text, checked on whatever is on the screen right now.
import type { Page } from '@playwright/test';

/** `width`: how wide the window is. Nothing may be wider. */
export const problemsOn = (page: Page, where: string, width = 360): Promise<string[]> => page.evaluate(([path, width]) => {
  const out: string[] = [];
  // A new card slides in from the side. Where the buttons are is measured when it has arrived.
  for (const a of document.getAnimations()) if ((a as CSSAnimation).animationName?.startsWith('slide')) a.finish();
  const dialog = document.querySelector('dialog[open]');
  const seen = (e: Element) => (e as HTMLElement).offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && (!dialog || dialog.contains(e));
  const tidy = (s: string) => s.replace(/\s+/g, ' ').trim();
  const name = (e: Element) => tidy(e.getAttribute('aria-label') || e.textContent || '').slice(0, 30);
  const controls = [...document.querySelectorAll('a, button, input, textarea')].filter(seen);
  const boxes = controls.map((e) => ({ e, r: e.getBoundingClientRect() }));
  // What a child who cannot read can hear here: the speakers, the words that "Listen" reads one by one, and buttons that say their own word when they are tapped.
  const texts = (e: Element, a: string) => (JSON.parse(e.getAttribute(a) || '[]') as [string, string][]).map((s) => tidy(s[1]));
  const heard = [...document.querySelectorAll('[data-say], [data-read], [data-hear]:not([data-option])')].filter(seen).flatMap((e) => texts(e, ['data-say', 'data-read', 'data-hear'].find((a) => e.hasAttribute(a))!));
  for (const { e, r } of boxes) {
    if (r.width < 47.99 || r.height < 47.99) out.push(`${path}: too small ${Math.round(r.width)}x${Math.round(r.height)} "${name(e)}"`);
    if (r.left < 5 || r.right > innerWidth - 5) out.push(`${path}: "${name(e)}" is cut off at the side or touches it (${Math.round(r.left)} to ${Math.round(r.right)})`);
    if (!name(e) && !(e as HTMLInputElement).labels?.length) out.push(`${path}: button without a name`);
    // Answers and choices are pictures or letters by themselves: a word or a speaker on them would give the answer away.
    // Also things to count, the four small pictures of the child's story, and the class number a child knows from school.
    // The arrows, the squares of the child's own field and the runs of a ball are signs by themselves. They have a name for screen readers.
    if (e.matches('[data-arrow], [data-square], [data-run-ball], [data-love], [data-piece], [data-thing]') && !texts(e, 'data-hear').some(Boolean)) out.push(`${path}: says nothing when it is tapped "${name(e)}"`);
    if (e.matches('[data-arrow], [data-dir], [data-square], textarea, [data-run-ball]:not(.btn), [data-answers] button')) continue;
    if (e.matches('.say, [data-option], [data-meet], [data-video]:not(.open), [data-shape], [data-colour], [data-read-all], input, .path a, .numbers a, [data-count] button, [data-frame], [data-pick]')) continue;
    if (!e.querySelector('svg, img')) out.push(`${path}: no picture "${name(e)}"`);
    // Each piece of text by itself. Numbers, the child's own animal, the letter of the next lesson and test labels are signs, not words.
    // Hidden words (.sr) are for screen readers.
    const pieces: string[] = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const t = tidy(n.textContent!); if (t && !/^([\d\s]+|\p{L})$/u.test(t) && seen(n.parentElement!) && !n.parentElement!.closest('[data-face-name], .pending, .sr')) pieces.push(t); }
    if (!pieces.length && !e.querySelector('[data-face-name]')?.textContent) out.push(`${path}: no word "${name(e)}"`);
    for (const t of pieces) if (!heard.some((h) => h.includes(t))) out.push(`${path}: no speaker says "${t.slice(0, 40)}"`);
  }
  // In a lesson the cards scroll above the arrows. What is scrolled away is not on the screen, so it cannot cover anything.
  const area = document.querySelector('.cards')?.getBoundingClientRect();
  if (area) for (const b of boxes) if (b.e.closest('.cards')) b.r = new DOMRect(b.r.x, Math.max(b.r.y, area.top), b.r.width, Math.max(0, Math.min(b.r.bottom, area.bottom) - Math.max(b.r.y, area.top)));
  for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
    const [x, y] = [boxes[a], boxes[b]];
    if (x.e.contains(y.e) || y.e.contains(x.e) || x.e.closest('.kite-place') || y.e.closest('.kite-place')) continue;
    if (Math.min(x.r.right, y.r.right) - Math.max(x.r.left, y.r.left) > 1 && Math.min(x.r.bottom, y.r.bottom) - Math.max(x.r.top, y.r.top) > 1) out.push(`${path}: "${name(x.e)}" covers "${name(y.e)}"`);
  }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement!; const text = n.textContent!.trim();
    if (!text || !seen(e) || e.closest('.sr, script, style, svg')) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 18) out.push(`${path}: small text "${text.slice(0, 20)}"`);
    if (/[✗✘✕✖❌]/u.test(text)) out.push(`${path}: a cross`);
  }
  if (document.documentElement.scrollWidth > width) out.push(`${path}: wider than the window (${document.documentElement.scrollWidth})`);
  if (!document.querySelector('.top a[href$="/help/"]')) out.push(`${path}: no Help button`);
  if (!document.querySelector('[data-switch]')) out.push(`${path}: no language switch`);
  if (document.querySelectorAll('h1').length !== 1) out.push(`${path}: needs exactly one main heading`);
  return out;
}, [where, width] as const);
