import { finish, lastAnimal, load, save } from './store.ts';
import { canSay, read, say, sayKeys, line, text, onVoices, type Sound } from './sound.ts';
import { maybeRest } from './day.ts';
import { Paper } from './paper.ts';
import { nextStep, placeFor } from '../lib/path.ts';
import { stepAddress } from './steps.ts';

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
const note = (card: HTMLElement, words: string) => { const n = card.querySelector('[data-note]'); if (n) n.textContent = words; };
const ready = () => next.classList.add('ready');

function show(card: HTMLElement, speak = true) {
  for (const c of [...game, ...cards]) c.hidden = c !== card;
  if (speak) { card.focus({ preventScroll: true }); say(read(card, 'auto')); }
  scrollTo(0, 0);
}
function openPaper(card: HTMLElement) {
  const el = card.querySelector<HTMLCanvasElement>('[data-paper]');
  if (!el || papers.has(card)) return;
  const memory = card.dataset.card === 'memory';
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
      if (first || done || lifts >= 3) save(animal, (s) => { s.traces[letter] = paper.strokes; });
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
function end() {
  const s = finish(animal, id);
  // Two missed cards in the very first lesson: Home offers something easier, if there is something easier.
  if (s.done.filter((d) => d !== 'kite').length === 1 && missed.size >= 2 && s.start && s.start !== 'ga') save(animal, (x) => { x.easier = true; });
  finishLink.href = stepAddress(nextStep(s));
  maybeRest(15);
}

// The starting game: at most 6 cards. It stops at the first miss and starts teaching at once.
function place(card: number) {
  const start = placeFor(card);
  save(animal, (s) => { s.start = start; });
  if (start === 'ga') { arrows.hidden = false; go(0, false); say([line('start.begin'), ...read(cards[0], 'auto')]); }
  else location.replace(stepAddress(nextStep({ start, done: load(animal).done })));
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

for (const card of cards) {
  for (const b of card.querySelectorAll<HTMLElement>('[data-meet]')) b.onclick = () => {
    b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
    say(read(b, 'meet')); ready();
  };
  const options = [...card.querySelectorAll<HTMLElement>('[data-option]')];
  const right = options.find((o) => o.dataset.right !== undefined);
  for (const b of options) b.onclick = () => {
    right!.classList.remove('look');
    if (b === right) {
      b.classList.add('won', 'pop'); const c = cheer();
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
box.addEventListener('pointerdown', (e) => { from = (e.target as Element).closest('canvas') ? null : { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', (e) => {
  if (!from || arrows.hidden) return;
  const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at + (dx < 0 ? 1 : -1));
});
addEventListener('keydown', (e) => { if (!arrows.hidden && !(e.target as Element).closest('canvas')) { if (e.key === 'ArrowRight') go(at + 1); if (e.key === 'ArrowLeft') go(at - 1); } });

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
