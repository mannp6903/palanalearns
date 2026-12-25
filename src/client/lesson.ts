import { finish, lastAnimal, load, save } from './store.ts';
import { canSay, read, say, sayKeys, line, text, onVoices, type Sound } from './sound.ts';
import { maybeRest } from './day.ts';
import { Paper } from './paper.ts';
import { program } from './program.ts';
import type { Board } from '../lib/grid.ts';
import { firstLesson, placeFor } from '../lib/path.ts';
import { nextFor, stepAddress } from './steps.ts';

const $ = <T extends HTMLElement>(s: string, from: ParentNode = document) => from.querySelector<T>(s)!;
const box = $('[data-lesson]');
const id = box.dataset.lesson!;
const animal = lastAnimal();
const game = [...box.querySelectorAll<HTMLElement>('[data-game]')];
const cards = [...box.querySelectorAll<HTMLElement>('[data-card]')];
const beads = [...document.querySelectorAll<HTMLElement>('[data-string] i')];
const [back, next, finishLink, arrows] = [$('[data-back]'), $('[data-next]'), $<HTMLAnchorElement>('[data-finish]'), $('[data-arrows]')];
const papers = new Map<HTMLElement, Paper>();
const missed = new Set<HTMLElement>();
let at = 0;
let praise = 0;

// The right answer is never always in the same place.
for (const o of box.querySelectorAll<HTMLElement>('[data-options]')) for (const b of [...o.children].sort(() => Math.random() - 0.5)) o.append(b);

const cheer = (): Sound => line(`yes.${(praise++ % 3) + 1}`);
/** The card has room for the hint. On a phone with very big letters it may not, and then the hint comes into sight by itself. */
const note = (card: HTMLElement, words: string) => { const n = card.querySelector('[data-note]'); if (!n) return; n.textContent = words; if (words) n.scrollIntoView({ block: 'nearest' }); };
const ready = () => next.classList.add('ready');

function show(card: HTMLElement, speak = true) {
  for (const c of [...game, ...cards]) c.hidden = c !== card;
  if (speak) { card.focus({ preventScroll: true }); say(read(card, 'auto')); }
  box.scrollTop = 0; card.dispatchEvent(new Event('card', { bubbles: true })); // turn.ts brings the 3D model of this card, if there is one
}
function openPaper(card: HTMLElement) {
  const el = card.querySelector<HTMLCanvasElement>('[data-paper]');
  if (!el || papers.has(card)) return;
  const memory = card.dataset.card === 'memory';
  // Only the 35 letters are kept, for the poster. Numbers and barakhadi are for practice.
  const keep = card.dataset.keep !== undefined;
  const letter = card.dataset.letter!;
  let done = false;
  const first = !load(animal).traces[letter]?.length;
  const paper = new Paper(el, memory, {
    paint: () => {},
    lift: (covered, lifts) => {
      if (memory) return;
      if (!done && covered >= 0.7) { done = true; note(card, text('yes.2')); sayKeys(`yes.${(praise++ % 3) + 1}`); ready(); }
      else if (!done && lifts >= 3) { note(card, text('try.good')); if (lifts === 3) sayKeys('try.good'); ready(); }
      // Every try is worth keeping. Only a good or longer try replaces an older one.
      if (keep && (first || done || lifts >= 3)) save(animal, (s) => { s.traces[letter] = paper.strokes; });
    },
  });
  papers.set(card, paper);
  $('[data-clean]', card).onclick = () => { paper.clean(); done = false; note(card, ''); };
  card.querySelector<HTMLElement>('[data-reveal]')?.addEventListener('click', () => { paper.reveal(); note(card, text('do.compare')); sayKeys('do.compare'); ready(); });
}
function go(n: number, speak = true) {
  if (n < 0 || n >= cards.length) return;
  if (n > at && maybeRest(20)) speak = false;
  box.classList.toggle('back', n < at);
  at = n;
  arrows.hidden = false;
  next.classList.remove('ready');
  show(cards[at], speak);
  openPaper(cards[at]);
  beads.forEach((b, i) => { b.className = i < at ? 'past' : i === at ? 'here' : ''; });
  const last = at === cards.length - 1;
  back.style.visibility = at === 0 ? 'hidden' : '';
  next.hidden = last; finishLink.hidden = !last;
  if (last) end();
}
const newLesson = !load(animal).done.includes(id);
function end() {
  const s = finish(animal, id);
  // Two missed cards in the first lesson after the starting game, or after "something easier": Home offers something easier, if there is any.
  const first = s.done.filter((d) => d !== 'kite').length === 1 || (newLesson && id === firstLesson(s.start));
  if (first && missed.size >= 2 && s.start && s.start !== 'ga') save(animal, (x) => { x.easier = true; });
  finishLink.href = stepAddress(nextFor(s));
  maybeRest(15);
}

// The starting game: at most 6 cards. It stops at the first miss and starts teaching at once.
function place(card: number) {
  const start = placeFor(card);
  save(animal, (s) => { s.start = start; });
  if (start === 'ga') { arrows.hidden = false; go(0, false); say([line('start.begin'), ...read(cards[0], 'auto')]); }
  else location.replace(stepAddress(nextFor({ start, done: load(animal).done })));
}
game.forEach((card, i) => {
  $('[data-show-me]', card).onclick = () => place(i + 1);
  for (const b of card.querySelectorAll<HTMLElement>('[data-option]')) b.onclick = () => {
    if (b.dataset.right === undefined) return place(i + 1);
    b.classList.add('won');
    card.querySelectorAll<HTMLButtonElement>('button').forEach((x) => { x.disabled = true; });
    say([cheer()]);
    setTimeout(() => (i === game.length - 1 ? place(7) : show(game[i + 1])), 650);
  };
});

/** Tap each thing once. It is counted aloud, and its number stays on it. Tapping one again says its number again. */
function counting(card: HTMLElement, box: HTMLElement) {
  const numbers = read(box, 'count'), figures = JSON.parse(box.dataset.figures!) as string[], total = $('[data-total]', card);
  let n = 0;
  for (const b of box.querySelectorAll<HTMLElement>('button')) b.onclick = () => {
    if (b.dataset.n) { say([numbers[+b.dataset.n - 1]]); return; }
    b.dataset.n = String(++n);
    const mark = document.createElement('b'); mark.textContent = figures[n - 1]; b.append(mark);
    total.textContent = figures[n - 1];
    if (n === numbers.length) { say([numbers[n - 1], cheer()]); ready(); } else say([numbers[n - 1]]);
  };
}
/** An English line, taken apart into words. The child taps them in the right order. */
function ordering(card: HTMLElement, box: HTMLElement) {
  const whole = read(box, 'order')[0];
  const words = whole[1].split(' ');
  const [lineEl, wordsEl] = [$('[data-line]', box), $('[data-words]', box)];
  let n = 0;
  const buttons = words.map((w) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'word-button'; b.textContent = w; b.dataset.meet = ''; return b; });
  const one = (w: string): Sound => [w, w.replace(/[.,?!]/g, ''), 'en', ''];
  buttons.forEach((b, i) => { b.onclick = () => {
    buttons.forEach((x) => x.classList.remove('look'));
    // The same word may come twice, so the word counts, not the button.
    if (words[i] !== words[n]) {
      missed.add(card); const right = buttons.find((x, k) => !x.disabled && words[k] === words[n])!; right.classList.add('look');
      note(card, text('try.this')); say([one(words[i]), line('try.this'), one(words[n])]); return;
    }
    n++; b.disabled = true; b.classList.add('used'); note(card, '');
    const s = document.createElement('span'); s.textContent = words[i]; lineEl.append(s);
    if (n === words.length) { const c = cheer(); note(card, c[1]); say([whole, c]); ready(); } else say([one(words[i])]);
  }; });
  // Never already in the right order.
  const mixed = buttons.map((_, i) => i).sort(() => Math.random() - 0.5);
  if (mixed.every((x, i) => x === i)) mixed.push(mixed.shift()!);
  wordsEl.append(...mixed.map((i) => buttons[i]));
}

/** Typing with the phone's own keyboard. Big or small letters and the full stop do not matter: trying does. */
function typing(card: HTMLElement, input: HTMLInputElement) {
  const plain = (s: string) => s.normalize('NFC').toLowerCase().replace(/[.,!?।]/g, '').replace(/\s+/g, ' ').trim();
  const target = plain($('[data-target]', card).textContent!);
  let done = false;
  input.oninput = () => {
    if (done || plain(input.value) !== target) return;
    done = true; const c = cheer(); note(card, c[1]); say([c]); ready(); input.classList.add('won');
  };
  // "Done" on the keyboard closes it, so that the arrows are in sight again.
  input.onkeydown = (e) => { if (e.key === 'Enter') input.blur(); };
}
/** A program of arrows (src/client/program.ts). */
function arrowCard(card: HTMLElement, box: HTMLElement) {
  const board = JSON.parse(box.dataset.board!) as Board;
  program(box, {
    board: () => board,
    done: () => { const c = cheer(); note(card, c[1]); say([c]); ready(); },
    stuck: (why) => { note(card, text(`try.${why}`)); sayKeys(`try.${why}`); },
  });
}

for (const card of cards) {
  const all = card.querySelector('[data-tap-all]'), heard = new Set<Element>();
  for (const b of card.querySelectorAll<HTMLElement>('[data-meet]')) b.onclick = () => {
    b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    say(read(b, 'meet')); b.classList.add('heard'); heard.add(b);
    if (!all || heard.size === all.children.length) ready();
  };
  const things = card.querySelector<HTMLElement>('[data-count]'), order = card.querySelector<HTMLElement>('[data-order]');
  if (things) counting(card, things);
  if (order) ordering(card, order);
  const box = card.querySelector<HTMLElement>('[data-program-box]'), input = card.querySelector<HTMLInputElement>('[data-type]');
  if (box) arrowCard(card, box);
  if (input) typing(card, input);
  const options = [...card.querySelectorAll<HTMLElement>('[data-option]')];
  // Some questions have more than one good answer.
  const right = options.find((o) => o.dataset.right !== undefined);
  const good = card.querySelector('[data-options]');
  for (const b of options) b.onclick = () => {
    right!.classList.remove('look');
    if (b.dataset.right !== undefined) {
      b.classList.add('won', 'pop'); const c = good?.hasAttribute('data-good') ? read(good, 'good')[0] : cheer();
      note(card, c[1]); say([...read(b, 'hear'), c]); ready();
    } else {
      missed.add(card); right!.classList.add('look'); note(card, text('try.this'));
      say([...read(b, 'hear'), line('try.this'), ...read(right!, 'hear')]);
    }
  };
  card.querySelector<HTMLElement>('[data-said]')?.addEventListener('click', () => { const c = cheer(); note(card, c[1]); say([c]); ready(); });
}

next.onclick = () => go(at + 1);
back.onclick = () => go(at - 1);
let from: { x: number; y: number } | null = null;
box.addEventListener('pointerdown', (e) => { from = (e.target as Element).closest('canvas, input') ? null : { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', (e) => {
  if (!from || arrows.hidden) return;
  const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1));
});
addEventListener('keydown', (e) => { if (!arrows.hidden && !(e.target as Element).closest('canvas, input')) { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); } });

// First time: the starting game. Its first card speaks by itself, because the child has just tapped.
const newChild = game.length > 0 && !load(animal).start;
let spoken = false;
const open = (speak: boolean) => { if (newChild) { arrows.hidden = true; show(game[0], speak); } else go(0, speak); };
open(false);
// Phones load their voices a little later, so speak as soon as one is ready.
onVoices(() => {
  if (spoken || at > 0) return;
  const card = [...game, ...cards].find((c) => !c.hidden);
  if (!card || !read(card, 'auto').some((x) => canSay([x]))) return;
  spoken = true; say(read(card, 'auto'));
});

// Models that a finger turns: later, by themselves, only in lessons that have one and only on phones that can do it easily (src/client/turn.ts).
const later = () => ('requestIdleCallback' in window ? requestIdleCallback(() => import('./turn.ts'), { timeout: 3000 }) : setTimeout(() => import('./turn.ts'), 600));
if (box.querySelector('[data-model]')) { if (document.readyState === 'complete') later(); else addEventListener('load', later); }
