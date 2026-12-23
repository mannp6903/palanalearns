import { height, nextStep } from '../lib/path.ts';
import { lastAnimal, load, save, savedLang } from './store.ts';
import { stepAddress } from './steps.ts';

const root = document.documentElement;
const all = (s: string) => document.querySelectorAll<HTMLElement>(s);
// A child who chose English last time gets English again. The switch on the page always wins.
if (root.lang === 'gu' && savedLang() === 'en') location.replace(`${root.dataset.base}en/`);

const animal = lastAnimal();
if (animal) {
  const child = load(animal);
  const step = nextStep(child);
  all('[data-new]').forEach((e) => { e.hidden = true; });
  all('[data-back]').forEach((e) => { e.hidden = false; });
  all('[data-step]').forEach((e) => { e.hidden = e.dataset.step !== step; });
  document.querySelector<HTMLAnchorElement>('[data-main]')!.href = stepAddress(step);
  document.querySelector<HTMLElement>('[data-kite]')!.style.setProperty('--up', String(height(child)));
  document.body.classList.add('known');
  const easier = document.querySelector<HTMLElement>('[data-easier]')!;
  easier.hidden = !child.easier;
  easier.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) save(animal, (s) => { s.start = 'ga'; s.easier = false; }); });
}
