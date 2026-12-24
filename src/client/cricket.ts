// The score of a real game with friends, then its average. The score stays when the phone is locked or the page is opened again.
import { answers, average, BALLS, board, outs, overs, total } from '../lib/score.ts';
import { $, all } from './choose.ts';
import { finish, lastAnimal, load, save } from './store.ts';
import { read, say, sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';

const animal = lastAnimal();
const kept = load(animal).match;
let balls: number[] = Array.isArray(kept) ? kept.filter((b) => Number.isInteger(b) && b >= -1 && b <= 6) : [];
const keep = () => save(animal, (s) => { s.match = balls; });
const outWord = $('[data-run-ball="-1"] span').textContent!;

function paint() {
  $('[data-total]').textContent = String(total(balls)); $('[data-over]').textContent = board(balls); $('[data-outs]').textContent = String(outs(balls));
  const now = balls.length ? overs(balls).at(-1)! : [];
  $('[data-balls]').replaceChildren(...now.map((b) => { const li = document.createElement('li'); li.textContent = b < 0 ? outWord : String(b); li.className = b < 0 ? 'out' : b >= 4 ? 'four' : ''; return li; }));
  $<HTMLButtonElement>('[data-undo-ball]').disabled = !balls.length;
}
all('[data-run-ball]').forEach((b) => { b.onclick = () => { balls.push(+b.dataset.runBall!); $('[data-note]').textContent = ''; keep(); paint(); say(read(b, 'hear')); }; });
$('[data-undo-ball]').onclick = () => { balls.pop(); keep(); paint(); };
const screen = (name: string) => { all('[data-step]').forEach((s) => { s.hidden = s.dataset.step !== name; }); scrollTo(0, 0); };

$('[data-end]').onclick = () => {
  if (balls.length < BALLS) { $('[data-note]').textContent = text('bat.first'); sayKeys('bat.first'); return; }
  const each = overs(balls).map(total), mean = average(balls), high = Math.max(...each, 1);
  const bars = $('[data-bars]');
  // Long games: the last eight overs are drawn, the sum uses all of them.
  bars.replaceChildren(...each.slice(-8).map((n) => { const i = document.createElement('i'), b = document.createElement('b'); i.style.height = `${(n / high) * 116}px`; b.textContent = String(n); i.append(b); return i; }));
  bars.style.setProperty('--mean', `${(mean / high) * 116}px`); bars.style.setProperty('--seen', '0');
  $('[data-figures]').textContent = `${total(balls)} ÷ ${each.length} = ?`;
  $('[data-known]').hidden = true; $('[data-sum-note]').textContent = ''; $('[data-last-note]').textContent = '';
  $('[data-answers]').replaceChildren(...answers(balls).map((n) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = String(n);
    b.onclick = () => {
      const right = all('[data-answers] button').find((x) => x.textContent === String(mean))!;
      if (n !== mean) { right.classList.add('look'); $('[data-sum-note]').textContent = text('try.this'); sayKeys('try.this'); return; }
      right.classList.remove('look'); right.classList.add('hit'); all<HTMLButtonElement>('[data-answers] button').forEach((x) => { x.disabled = x !== right; });
      bars.style.setProperty('--seen', '1'); $('[data-figures]').textContent = `${total(balls)} ÷ ${each.length} ${mean * each.length === total(balls) ? '=' : '≈'} ${mean}`;
      $('[data-sum-note]').textContent = text('yes.2'); $('[data-known]').hidden = false; sayKeys('yes.2', 'bat.avg');
    };
    return b;
  }));
  // The board says 2.3 overs, the sum says 3. Tell the child why.
  $('[data-short]').hidden = balls.length % BALLS === 0;
  screen('sum'); sayKeys('bat.ask');
};
$('[data-told]').onclick = () => { finish(animal, 'cricket'); $('[data-last-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); };
$('[data-new-match]').onclick = () => { balls = []; keep(); paint(); screen('play'); };
paint();
