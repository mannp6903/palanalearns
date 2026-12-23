// Screens where the child chooses from big buttons, one screen at a time, and then a last screen. Used by the talk, film, plan and letter makers.
// The page has <section data-step="like" data-choose="3"> with [data-choice] buttons, and Next and Back at the bottom.
import { lastAnimal, load, save } from './store.ts';
import { sayKeys } from './sound.ts';

export const $ = <T extends HTMLElement>(s: string, from: ParentNode = document) => from.querySelector<T>(s)!;
export const all = <T extends HTMLElement>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];

interface Options {
  /** Where the choices are kept on this phone. */
  part: 'talk' | 'film' | 'plan' | 'letter';
  /** The words to say when a screen opens. */
  words: (step: string) => string[];
  /** A screen without choices decides itself whether Next may show. */
  ready?: (step: string) => boolean;
  open?: (step: string) => void;
}
export function choose({ part, words, ready, open }: Options) {
  const animal = lastAnimal();
  const steps = all('section[data-step]'), name = (n: number) => steps[n].dataset.step!;
  const chosen: string[] = (load(animal)[part] ?? []).filter((c) => { const [s, id] = c.split('.'); return !!document.querySelector(`[data-step="${s}"] [data-choice="${id}"]`); });
  const mine = (s: string) => chosen.filter((c) => c.startsWith(`${s}.`));
  let at = 0;
  function paint() {
    for (const s of steps) for (const b of all('[data-choice]', s)) b.setAttribute('aria-pressed', String(chosen.includes(`${s.dataset.step}.${b.dataset.choice}`)));
    // The lines the child chose, on the last screen.
    for (const li of all('[data-line]')) li.hidden = !chosen.includes(li.dataset.line!);
    const last = at === steps.length - 1, want = Number(steps[at].dataset.choose ?? 0);
    $('[data-back-row]').hidden = at === 0;
    $('[data-next-row]').hidden = last || (want ? mine(name(at)).length < want : !(ready?.(name(at)) ?? true));
  }
  function show(n: number, speak = true) {
    at = n; steps.forEach((s, i) => { s.hidden = i !== n; }); paint(); open?.(name(n)); scrollTo(0, 0);
    if (speak) sayKeys(...words(name(n)));
  }
  for (const s of steps) for (const b of all('[data-choice]', s)) b.onclick = () => {
    const step = s.dataset.step!, id = `${step}.${b.dataset.choice}`, i = chosen.indexOf(id), most = Number(s.dataset.choose);
    if (i >= 0) chosen.splice(i, 1);
    else {
      chosen.push(id);
      // One too many: the first choice makes room.
      if (mine(step).length > most) chosen.splice(chosen.indexOf(mine(step)[0]), 1);
    }
    save(animal, (x) => { x[part] = chosen; }); paint();
  };
  $('[data-on]').onclick = () => show(at + 1);
  $('[data-prev]').onclick = () => show(at - 1);
  show(0, false);
  return { show, paint, picked: (step: string) => mine(step).map((c) => c.slice(step.length + 1)) };
}
