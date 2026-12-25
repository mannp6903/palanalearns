// "I made it": things made with real hands. The child says so, and nobody checks it.
import { finish, lastAnimal } from './store.ts';
import { sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';

export function startMadeIt() {
  for (const b of document.querySelectorAll<HTMLElement>('[data-made-it]')) b.addEventListener('click', () => {
    finish(lastAnimal(), b.dataset.madeIt!);
    document.querySelector('[data-made-note]')!.textContent = text('yes.1');
    sayKeys('yes.1'); maybeRest(15); partyTime();
  });
}
