import { lastAnimal, load, save } from './store.ts';
import { read, say } from './sound.ts';
import { markMade } from './projects.ts';

const animal = lastAnimal();
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const buttons = all('[data-love]');
const known = new Set(buttons.map((b) => b.dataset.love!));
let love = (load(animal).love ?? []).filter((l) => known.has(l));
function paint() {
  for (const b of buttons) b.setAttribute('aria-pressed', String(love.includes(b.dataset.love!)));
  for (const p of all('[data-part-of]')) p.hidden = !love.includes(p.dataset.partOf!);
  document.querySelector<HTMLElement>('[data-for]')!.hidden = !love.length;
}
for (const b of buttons) b.onclick = () => {
  const id = b.dataset.love!;
  love = love.includes(id) ? love.filter((l) => l !== id) : [...love, id];
  save(animal, (s) => { s.love = love; }); paint(); say(read(b, 'hear'));
};
paint(); markMade();
