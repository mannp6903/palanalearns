// Runs on every page.
import { startSound, onVoices, canSay, read, say, type Sound } from './sound.ts';
import { startDay } from './day.ts';
import { startKeeping } from './keep.ts';
import { startLinks } from './links.ts';
import { startMoving } from './move.ts';
import { lastAnimal, setLang } from './store.ts';

const faces = import.meta.glob<string>('../art/{hathi,mor,sinh,vandro,popat,kachbo,unt,biladi}.svg', { query: '?url', import: 'default', eager: true });
const animal = lastAnimal();
if (animal) {
  for (const el of document.querySelectorAll('[data-face]')) {
    const img = new Image(40, 40);
    img.src = faces[`../art/${animal}.svg`]; img.alt = '';
    el.replaceChildren(img);
  }
  document.querySelectorAll<HTMLElement>('[data-if-child]').forEach((e) => { e.hidden = false; });
  const names = document.querySelector('[data-names]');
  const name = names && (JSON.parse(names.textContent || '{}') as Record<string, string>)[animal];
  document.querySelectorAll('[data-face-name]').forEach((e) => { e.textContent = name || ''; });
}

startSound();
startDay();
startLinks();
startKeeping();
startMoving();

document.querySelector<HTMLAnchorElement>('[data-switch]')?.addEventListener('click', (e) => {
  const a = e.currentTarget as HTMLAnchorElement;
  setLang(a.dataset.switch!);
  a.search = location.search; a.hash = location.hash;
});

// One speaker reads the top buttons (and arrows) one after another, and lights each one.
const all = document.querySelector<HTMLElement>('[data-read-all]');
const readable = () => [...document.querySelectorAll<HTMLElement>('[data-read]')].filter((e) => e.offsetParent);
if (all) {
  onVoices(() => { all.hidden = !readable().some((e) => canSay(read(e, 'read'))); });
  all.addEventListener('click', () => {
    const els = readable();
    const list: Sound[] = els.map((e) => read(e, 'read')[0]);
    const off = () => els.forEach((e) => e.classList.remove('reading'));
    say(list, (i) => { off(); els[i].classList.add('reading'); }).finally(off);
  });
}
// Some browsers offer to put the site on the home screen. Ours never asks by itself: only the button on the Parents page does (src/client/parents.ts).
addEventListener('beforeinstallprompt', (e) => e.preventDefault());
