import { ALL_LESSONS, easierFor, height, placeReached, stageOf } from '../lib/path.ts';
import { lastAnimal, load, mark, save, savedLang, today } from './store.ts';
import { nextFor, stepAddress } from './steps.ts';
import { line, say, sayKeys } from './sound.ts';

const root = document.documentElement;
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = (s: string) => document.querySelectorAll<HTMLElement>(s);
// A child who chose English last time gets English again. The switch on the page always wins.
if (root.lang === 'gu' && savedLang() === 'en') location.replace(`${root.dataset.base}en/`);

const animal = lastAnimal();
root.classList.toggle('known', !!animal); // the page already did this for the first look (Page.astro). This is the exact answer.
if (animal) {
  const child = load(animal);
  const step = nextFor(child);
  const face = (JSON.parse($('[data-faces]').textContent!) as Record<string, { l?: string; p?: string }>)[step];
  if (face.l) { $('[data-kite-letter]').textContent = face.l; $('[data-kite-letter]').hidden = false; }
  if (face.p) { $<HTMLImageElement>('[data-kite-pic]').src = face.p; $('[data-kite-pic]').hidden = false; }
  for (const a of all('[data-main], [data-learn]')) (a as HTMLAnchorElement).href = stepAddress(step);
  $('[data-kite]').style.setProperty('--up', String(height(child)));

  const easier = $('[data-easier]');
  easier.hidden = !child.easier;
  easier.querySelector('a')!.href = stepAddress(nextFor(easierFor(child)));
  easier.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) save(animal, (s) => { Object.assign(s, easierFor(s)); }); });

  // The map: a cloud lies on places the child has not reached, and the place of the next lesson shines.
  const reached = placeReached(child);
  for (const p of all('[data-place]')) {
    p.classList.toggle('far', +p.dataset.place! > reached);
    p.classList.toggle('now', ALL_LESSONS.includes(step) && p.dataset.place === stageOf(step));
  }

  // Today: one thing to do away from the phone for each day of the week.
  $(`[data-day-line="${new Date().getDay() || 7}"]`).hidden = false;
  const panels = all('[data-panel]');
  const paint = () => {
    const day = today(load(animal));
    for (const p of all('[data-part]')) p.classList.toggle('done', !!day[p.dataset.part as 'learn']);
    $('[data-all-done]').hidden = !(day.learn && day.act && day.show);
  };
  const open = (name: string) => {
    panels.forEach((p) => { p.hidden = p.dataset.panel !== name || !p.hidden; });
    all('[data-open]').forEach((b) => b.setAttribute('aria-expanded', String(!$(`[data-panel="${b.dataset.open}"]`).hidden)));
  };
  all('[data-open]').forEach((b) => b.addEventListener('click', () => {
    open(b.dataset.open!);
    const panel = $(`[data-panel="${b.dataset.open}"]`);
    if (!panel.hidden) say(JSON.parse([...panel.querySelectorAll<HTMLElement>('.ask:not([hidden]) [data-say]')][0].dataset.say!));
  }));
  all('[data-mark]').forEach((b) => b.addEventListener('click', () => {
    mark(animal, b.dataset.mark as 'act'); open(''); paint();
    if (!$('[data-all-done]').hidden) sayKeys('plan.all'); else say([line('yes.1')]);
  }));
  paint();

  // 3D comes later, by itself, and only on phones that can do it easily (src/client/village.ts).
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(() => import('./village.ts'), { timeout: 3000 }) : setTimeout(() => import('./village.ts'), 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
}
