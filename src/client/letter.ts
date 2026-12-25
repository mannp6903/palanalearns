// A typed letter to someone at home. Kept only on this phone, never sent.
import { $, all, choose } from './choose.ts';
import { finish, lastAnimal, load, save } from './store.ts';
import { sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';

const animal = lastAnimal();
const box = $<HTMLTextAreaElement>('[data-text]');
box.value = load(animal).letterText ?? '';
// The first screen opens while this is still being made, so it has to exist before.
let flow: ReturnType<typeof choose> | undefined;
flow = choose({
  part: 'letter',
  words: (s) => (s === 'write' ? ['post.write', 'post.ideas'] : [`post.${s}`]),
  ready: () => box.value.trim().length >= 3,
  open: () => {
    const to = flow?.picked('to')[0];
    if (to) all('[data-dear]').forEach((p) => { p.textContent = `${text(`post.to.${to}`)},`; });
    $('[data-words]').textContent = box.value.trim();
  },
});
box.oninput = () => { save(animal, (s) => { s.letterText = box.value; }); flow!.paint(); };
// An idea starts a new sentence, and the child finishes it.
for (const b of all('[data-idea]')) b.onclick = () => {
  const start = box.value.trimEnd();
  box.value = `${start}${start ? '\n' : ''}${text(b.dataset.idea!)} `;
  box.focus(); box.setSelectionRange(box.value.length, box.value.length); box.oninput!(new Event('input') as InputEvent);
};
$('[data-read-it]').onclick = () => { finish(animal, 'letter'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); partyTime(); };
