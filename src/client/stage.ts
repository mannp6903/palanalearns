import { isOpen, nextStep } from '../lib/path.ts';
import { finish, lastAnimal, load } from './store.ts';
import { drawGlyph, drawTraced, FONT } from './paper.ts';
import { sayKeys, text } from './sound.ts';

const animal = lastAnimal();
const child = load(animal);
const next = nextStep(child);
const note = document.querySelector('[data-path-note]')!;
for (const li of document.querySelectorAll<HTMLElement>('[data-lesson-id]')) {
  const id = li.dataset.lessonId!;
  const open = isOpen(child, id);
  li.classList.toggle('done', child.done.includes(id));
  li.classList.toggle('now', id === next);
  li.classList.toggle('shut', !open);
  li.querySelector('a')!.addEventListener('click', (e) => {
    if (open) return;
    e.preventDefault(); note.textContent = text('stage1.locked'); sayKeys('stage1.locked');
    document.querySelector<HTMLElement>('.now')?.scrollIntoView({ block: 'center' });
  });
}

// "I made this": a poster of the child's own letters, made and kept only on this phone.
const canvas = document.querySelector<HTMLCanvasElement>('[data-poster]')!;
const letters = (JSON.parse(canvas.dataset.letters!) as [string, string][]);
if (letters.some(([id]) => child.traces[id]?.length)) {
  document.querySelector<HTMLElement>('[data-made-empty]')!.hidden = true;
  document.querySelector<HTMLElement>('[data-made-full]')!.hidden = false;
  const c = canvas.getContext('2d')!;
  const colours = ['#C4125F', '#0B6E82', '#1E7B45', '#D45A00'];
  c.fillStyle = '#DDF1FB'; c.fillRect(0, 0, 900, 1120);
  c.fillStyle = '#14274A'; c.font = `800 64px ${FONT}`; c.textAlign = 'center'; c.fillText(canvas.dataset.title!, 450, 104);
  letters.forEach(([id, glyph], i) => {
    const row = Math.floor(i / 3), size = 230, x = (i === 9 ? 1 : i % 3) * 280 + 55, y = row * 240 + 150;
    c.save(); c.translate(x, y);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, size, 222, 28); c.fill();
    drawGlyph(c, glyph, 222, '#E3EAF0');
    if (child.traces[id]?.length) drawTraced(c, glyph, child.traces[id], 222, colours[i % 4]);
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
