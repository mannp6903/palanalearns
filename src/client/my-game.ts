// "My own game": who walks, what to reach, trees on the way. The child plays it, lets someone play it, and makes it better.
import { shortest, type Spot } from '../lib/grid.ts';
import { $, all } from './choose.ts';
import { program } from './program.ts';
import { finish, lastAnimal, load, save, type Game } from './store.ts';
import { read, say, sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';

const animal = lastAnimal();
const urls = JSON.parse($('[data-game]').dataset.game!) as { who: string[]; goal: string[]; tree: string };
const FROM: Spot = [0, 3], TO: Spot = [3, 0];
const old = load(animal).game;
const spotOk = (b: unknown): b is Spot => Array.isArray(b) && b.length === 2 && b.every((n) => Number.isInteger(n) && n >= 0 && n < 4);
const game: Game = { who: urls.who[old?.who ?? -1] ? old!.who : 0, goal: urls.goal[old?.goal ?? -1] ? old!.goal : 0, blocks: Array.isArray(old?.blocks) ? old.blocks.filter(spotOk) : [] };
const keep = () => save(animal, (s) => { s.game = game; });
const board = () => ({ from: FROM, to: TO, blocks: game.blocks });
const SCREENS = ['who', 'goal', 'walls', 'test', 'friend', 'done'];
let at = 0, works = false, better = false;

const picture = (url: string) => { const i = new Image(); i.src = url; i.alt = ''; return i; };
const spot = (n: number): Spot => [n % 4, Math.floor(n / 4)];
const same = (a: Spot, b: Spot) => a[0] === b[0] && a[1] === b[1];
const tree = (s: Spot) => game.blocks.findIndex((b) => same(b, s));
/** What stands on each square of the field. */
function fill(squares: HTMLElement[]) {
  squares.forEach((el, n) => {
    const s = spot(n), url = same(s, FROM) ? urls.who[game.who] : same(s, TO) ? urls.goal[game.goal] : tree(s) >= 0 ? urls.tree : '';
    el.replaceChildren(...(url ? [picture(url)] : [])); el.classList.toggle('piece', same(s, FROM) || same(s, TO));
  });
}
const box = $('[data-program-box]');
const player = program(box, {
  board,
  done: () => { works = true; note('game.works'); paint(); },
  stuck: (why) => note(`try.${why}`),
});
function note(key: string) { $('[data-test-note]').textContent = text(key); sayKeys(key); }
function paint() {
  const name = SCREENS[at];
  for (const part of ['who', 'goal'] as const) all(`[data-step="${part}"] [data-piece]`).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.piece! === game[part])));
  const squares = all<HTMLButtonElement>('[data-square]');
  fill(squares);
  squares.forEach((b, n) => { const s = spot(n); b.disabled = same(s, FROM) || same(s, TO); b.setAttribute('aria-pressed', String(tree(s) >= 0)); });
  const open = !!shortest(board());
  if (open) $('[data-field-note]').textContent = '';
  $('[data-back-row]').hidden = at === 0 || name === 'done';
  $('[data-next-row]').hidden = name === 'friend' || name === 'done' || (name === 'walls' && !open) || (name === 'test' && !works);
}
function show(n: number, ...words: string[]) {
  at = n; const name = SCREENS[n];
  all('[data-step]').forEach((s) => { s.hidden = s.dataset.step !== name; });
  if (name === 'test') {
    works = false; $('[data-test-note]').textContent = '';
    box.querySelectorAll('.tree').forEach((x) => x.remove());
    for (const b of game.blocks) { const t = document.createElement('span'); t.className = 'thing tree'; t.style.cssText = `--x:${b[0]};--y:${b[1]}`; t.append(picture(urls.tree)); $('[data-goal]', box).before(t); }
    $('[data-who]', box).replaceChildren(picture(urls.who[game.who])); $('[data-goal]', box).replaceChildren(picture(urls.goal[game.goal]));
    player.reset();
  }
  if (name === 'done') {
    $('[data-shown]').replaceChildren(...Array.from({ length: 16 }, () => document.createElement('span'))); fill(all('[data-shown] > span'));
    finish(animal, 'game');
  }
  paint(); scrollTo(0, 0); sayKeys(...(words.length ? words : [`game.${name}`]));
}
for (const part of ['who', 'goal'] as const) all(`[data-step="${part}"] [data-piece]`).forEach((b) => { b.onclick = () => { game[part] = +b.dataset.piece!; keep(); paint(); say(read(b, 'hear')); }; });
all('[data-square]').forEach((b, n) => { b.onclick = () => {
  const s = spot(n), i = tree(s);
  if (i >= 0) game.blocks.splice(i, 1); else { game.blocks.push(s); say(read(b, 'hear')); }
  keep(); paint();
  if (!shortest(board())) { $('[data-field-note]').textContent = text('game.noway'); sayKeys('game.noway'); }
}; });
// The first answer always leads to one change, because every game gets better that way. After that, "fun" means it is ready.
all('[data-was]').forEach((b) => { b.onclick = () => {
  const was = b.dataset.was!;
  if (better && was === 'fun') { show(5); maybeRest(15); return; }
  better = true; const change = was !== 'hard' ? 'game.addTree' : game.blocks.length ? 'game.takeTree' : 'game.change';
  show(2, change); $('[data-field-note]').textContent = text(change);
}; });
$('[data-on]').onclick = () => show(at + 1);
$('[data-prev]').onclick = () => show(at - 1);
$('[data-more]').onclick = () => show(2);
keep(); paint();
