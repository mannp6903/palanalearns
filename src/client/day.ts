// Counts active minutes, on the phone only. After 15 minutes it kindly suggests a stop, once a day.
import { lastAnimal, load, save } from './store.ts';
import { sayKeys } from './sound.ts';

const today = () => new Date().toLocaleDateString('en-CA');
let lastTouch = Date.now();
export function startDay() {
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { lastTouch = Date.now(); }, { passive: true });
  setInterval(() => {
    const a = lastAnimal();
    if (!a || document.hidden || Date.now() - lastTouch > 60_000) return;
    save(a, (s) => { s.day = s.day?.d === today() ? { ...s.day, s: s.day.s + 10 } : { d: today(), s: 10, told: false }; });
  }, 10_000);
  document.querySelector('[data-day-more]')?.addEventListener('click', () => document.querySelector<HTMLDialogElement>('[data-day]')?.close());
}
/** At the end of a lesson: from 15 minutes. At the end of a card: from 20. */
export function maybeRest(minutes: 15 | 20): boolean {
  const a = lastAnimal();
  const day = load(a).day;
  if (!a || !day || day.d !== today() || day.told || day.s < minutes * 60) return false;
  save(a, (s) => { if (s.day) s.day.told = true; });
  document.querySelector<HTMLDialogElement>('[data-day]')?.showModal();
  sayKeys('day.done');
  return true;
}
