// Something made by hand can end a stage. A moment after "well done" the celebration opens by itself.
// Not when the child touches the page again, and not over the words "enough for today": then the kite on Home leads there next time.
import { lastAnimal, load } from './store.ts';
import { owed, stepAddress } from './steps.ts';

export function partyTime() {
  if (owed(load(lastAnimal())) === null) return;
  const go = setTimeout(() => { if (!document.querySelector('[data-day][open]')) location.href = stepAddress('party'); }, 1900);
  setTimeout(() => { for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(e, () => clearTimeout(go), { once: true, passive: true }); }, 0);
}
