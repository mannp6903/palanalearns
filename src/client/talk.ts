// My two-minute English talk. No microphone: the child speaks, a kite shows the time. Kept only on this phone.
import { finish, lastAnimal, load, save } from './store.ts';
import { sayKeys, stop, text } from './sound.ts';
import { maybeRest } from './day.ts';

const $ = <T extends HTMLElement>(s: string, from: ParentNode = document) => from.querySelector<T>(s)!;
const all = <T extends HTMLElement>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];
const animal = lastAnimal();
const steps = all('section[data-step]'), talk = steps.length - 1;
/** Tests use a shorter talk: ?t=300 is 300 milliseconds. */
const time = Number(new URLSearchParams(location.search).get('t')) || 120_000;
const chosen: string[] = (load(animal).talk ?? []).filter((c) => { const [s, id] = c.split('.'); return !!document.querySelector(`[data-step="${s}"] [data-choice="${id}"]`); });
let at = 0;

const mine = (s: string) => chosen.filter((c) => c.startsWith(`${s}.`));
function paint() {
  for (const s of steps.slice(0, talk)) for (const b of all('[data-choice]', s)) b.setAttribute('aria-pressed', String(chosen.includes(`${s.dataset.step}.${b.dataset.choice}`)));
  for (const li of all('[data-line]')) li.hidden = !chosen.includes(li.dataset.line!);
  const step = steps[at];
  $('[data-back-row]').hidden = at === 0;
  $('[data-next-row]').hidden = at === talk || mine(step.dataset.step!).length < +step.dataset.choose!;
}
function show(n: number, speak = true) {
  at = n; steps.forEach((s, i) => { s.hidden = i !== n; }); paint(); scrollTo(0, 0);
  if (speak) sayKeys(n === talk ? 'talk.ready' : `talk.${steps[n].dataset.step}`);
}
for (const s of steps.slice(0, talk)) for (const b of all('[data-choice]', s)) b.onclick = () => {
  const id = `${s.dataset.step}.${b.dataset.choice}`, i = chosen.indexOf(id);
  if (i >= 0) chosen.splice(i, 1);
  else {
    chosen.push(id);
    // One too many: the first choice makes room.
    if (mine(s.dataset.step!).length > +s.dataset.choose!) chosen.splice(chosen.indexOf(mine(s.dataset.step!)[0]), 1);
  }
  save(animal, (x) => { x.talk = chosen; }); paint();
};
$('[data-on]').onclick = () => show(at + 1);
$('[data-prev]').onclick = () => show(at - 1);

$('[data-start]').onclick = () => {
  stop(); $('[data-start-row]').hidden = true; $('[data-moves]').hidden = true; $('[data-timer]').hidden = false; $('.lines').scrollIntoView({ block: 'start' });
  const from = Date.now();
  const tick = setInterval(() => {
    const part = Math.min(1, (Date.now() - from) / time);
    $('[data-rise]').style.setProperty('--up', String(part));
    if (part < 1) return;
    clearInterval(tick); $('[data-timer]').hidden = true; $('[data-after]').hidden = false; $('[data-moves]').hidden = false; sayKeys('talk.done', 'talk.family');
  }, 200);
};
$('[data-said-it]').onclick = () => { finish(animal, 'talk'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); };
show(0, false);
