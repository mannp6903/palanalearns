// A program of arrows: add, change, run. A program that does not work yet is normal: one arrow shines, and the child changes it.
import { DIRS, walk, type Board, type Dir } from '../lib/grid.ts';
import { read, say } from './sound.ts';

export interface Program { reset: () => void }
export function program(box: HTMLElement, o: { board: () => Board; done: () => void; stuck: (why: 'wall' | 'more') => void }): Program {
  const $ = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!;
  const [strip, who, run, undo] = [$('[data-steps]'), $('[data-who]'), $<HTMLButtonElement>('[data-run]'), box.querySelector<HTMLButtonElement>('[data-undo]')];
  const pad = [...box.querySelectorAll<HTMLButtonElement>('[data-arrow]')];
  const names = new Map(pad.map((b) => [b.dataset.arrow as Dir, b]));
  const repeat = box.dataset.mode === 'repeat', max = Number(box.dataset.max);
  const given = [...(box.dataset.given ?? '')] as Dir[];
  let steps = [...given], busy = false;

  const place = ([x, y]: readonly number[]) => { who.style.setProperty('--x', String(x)); who.style.setProperty('--y', String(y)); };
  const hear = (d: Dir) => say(read(names.get(d)!, 'hear'));
  function paint(look: number | null = null) {
    strip.querySelectorAll('button').forEach((b) => b.remove());
    steps.forEach((d, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.dir = d;
      b.setAttribute('aria-label', `${i + 1}: ${names.get(d)!.getAttribute('aria-label')}`);
      b.append(names.get(d)!.querySelector('svg')!.cloneNode(true));
      b.classList.toggle('look', i === look);
      // Tapping an arrow turns it.
      b.onclick = () => { if (busy) return; steps[i] = DIRS[(DIRS.indexOf(steps[i]) + 1) % 4]; place(o.board().from); paint(); hear(steps[i]); };
      strip.append(b);
    });
    for (const b of pad) b.disabled = busy || steps.length >= max || box.dataset.mode === 'fix';
    run.disabled = busy || !steps.length; if (undo) undo.disabled = busy || !steps.length;
  }
  for (const b of pad) b.onclick = () => { if (busy || steps.length >= max) return; steps.push(b.dataset.arrow as Dir); place(o.board().from); paint(); hear(b.dataset.arrow as Dir); };
  if (undo) undo.onclick = () => { steps = []; place(o.board().from); paint(); };
  run.onclick = async () => {
    if (busy || !steps.length) return;
    busy = true; paint();
    const { path, done, hit } = walk(o.board(), steps, repeat);
    for (const [i, spot] of path.entries()) {
      place(spot);
      strip.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', i > 0 && k === (i - 1) % steps.length));
      await new Promise((r) => setTimeout(r, 380));
    }
    busy = false; paint(hit);
    if (done) o.done(); else o.stuck(hit === null ? 'more' : 'wall');
  };
  paint();
  return { reset: () => { steps = [...given]; place(o.board().from); paint(); } };
}
