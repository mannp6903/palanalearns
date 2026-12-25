import { isOpen } from '../lib/path.ts';
import { stepFor } from './steps.ts';
import { finish, lastAnimal, load } from './store.ts';
import { drawGlyph, drawTraced, FONT } from './paper.ts';
import { sayKeys, text } from './sound.ts';
import { startMadeIt } from './made-it.ts';

// The wide picture of the place is saved only after it was seen once. Without it the small one, which every phone saves, takes its place. Without both there are still sky and grass.
const place = document.querySelector<HTMLImageElement>('.place-top img'), noPlace = () => { const wide = place!.parentElement!.querySelector('source'); if (wide) wide.remove(); else place!.hidden = true; };
place?.addEventListener('error', noPlace); if (place?.complete && !place.naturalWidth) noPlace();

const animal = lastAnimal();
const child = load(animal);
const next = stepFor(child);
const note = document.querySelector('[data-path-note]')!;
const all = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
// The next step shines. When that step is somewhere else (the kite game, Stage 0), the first lesson here that the child can do shines instead.
const steps = all('[data-lesson-id]').map((li) => li.dataset.lessonId!);
const shine = steps.includes(next) ? next : steps.find((id) => isOpen(child, id) && !child.done.includes(id));
for (const li of all('[data-lesson-id]')) {
  const id = li.dataset.lessonId!;
  const open = isOpen(child, id);
  li.classList.toggle('done', child.done.includes(id));
  li.classList.toggle('now', id === shine);
  li.classList.toggle('shut', !open);
  li.querySelector('a')!.addEventListener('click', (e) => {
    if (open) return;
    e.preventDefault(); note.textContent = text('stage1.locked'); sayKeys('stage1.locked');
    fold(here, true); (document.querySelector('.now') ?? note).scrollIntoView({ block: 'center' });
  });
}
// A long stage has parts. The one with the next lesson is open, or else the last one this child has reached.
const groups = all('[data-group]');
const fold = (g: HTMLElement, open: boolean) => { g.querySelector<HTMLElement>('[data-path]')!.hidden = !open; g.querySelector('[data-fold]')?.setAttribute('aria-expanded', String(open)); };
const here = groups.find((g) => g.querySelector('.now')) ?? [...groups].reverse().find((g) => g.querySelector('li:not(.shut)')) ?? groups[0];
if (groups.length > 1) for (const g of groups) { fold(g, g === here); g.querySelector('[data-fold]')!.addEventListener('click', () => fold(g, !!g.querySelector<HTMLElement>('[data-path]')!.hidden)); }

// A stage that was celebrated can be celebrated again (src/client/party.ts).
const again = document.querySelector<HTMLElement>('[data-party-again]'); if (again && child.party?.includes(Number(again.dataset.partyAgain))) again.hidden = false;

// Stage 0 and Stage 4: made with real hands, away from the phone.
startMadeIt();

// "I made this": a poster of the child's own letters, made and kept only on this phone.
const canvas = document.querySelector<HTMLCanvasElement>('[data-poster]');
const letters = (JSON.parse(canvas?.dataset.letters ?? '[]') as [string, string][]);
const FIRST = 10;
if (canvas && letters.some(([id]) => child.traces[id]?.length)) {
  document.querySelector<HTMLElement>('[data-made-empty]')!.hidden = true;
  document.querySelector<HTMLElement>('[data-made-full]')!.hidden = false;
  const c = canvas.getContext('2d')!;
  const colours = ['#C4125F', '#0B6E82', '#1E7B45', '#D45A00'];
  c.fillStyle = '#DDF1FB'; c.fillRect(0, 0, 900, 1120);
  c.fillStyle = '#14274A'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.fillText(canvas.dataset.title!, 450, 104);
  // First the ten first letters, big. When the child has written more, all 35 letters, smaller.
  const many = letters.slice(FIRST).some(([id]) => child.traces[id]?.length);
  const size = many ? 126 : 222;
  (many ? letters : letters.slice(0, FIRST)).forEach(([id, glyph], i) => {
    const x = many ? (i % 5) * 162 + 63 : (i === 9 ? 1 : i % 3) * 280 + 59, y = many ? Math.floor(i / 5) * 136 + 150 : Math.floor(i / 3) * 240 + 150;
    c.save(); c.translate(x, y);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, size, size, size / 8); c.fill();
    drawGlyph(c, glyph, size, '#E3EAF0');
    if (child.traces[id]?.length) drawTraced(c, glyph, child.traces[id], size, colours[i % 4]);
    c.restore();
  });
  document.querySelector('[data-keep]')!.addEventListener('click', () => canvas.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'palana.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }));
}
// The child has been here, so Home moves on, also when no letter was written yet. The poster waits here for later.
if (location.hash === '#made' && next === 'made') finish(animal, 'made');
