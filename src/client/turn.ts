// Brings the 3D models onto the lesson cards: the drawn picture becomes a thing that a finger can turn.
// Works on top of a card that is complete without it. One canvas goes from card to card.
import type { Turning } from '../three/model.ts';
import { get3d, lastAnimal, set3d } from './store.ts';
import { calm, pace, strongEnough, test, type Pace } from './strong.ts';

const lesson = document.querySelector<HTMLElement>('[data-lesson]')!;
const boxes = [...lesson.querySelectorAll<HTMLElement>('[data-model]')];
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
let turning: Turning | undefined, watching: Pace | undefined, here: HTMLElement | undefined, off = false, dots = Math.min(devicePixelRatio, innerWidth < 1000 ? 1.5 : 2);
/** Counts every new card. A model that is still loading when the child goes on is not shown. */
let ticket = 0;
const own = (box: HTMLElement) => (box.dataset.own === undefined ? null : lastAnimal());
const size = () => { if (!here || !turning) return; turning.resize(canvas.clientWidth, canvas.clientHeight, dots); turning.draw(performance.now()); };
const mark = (box: HTMLElement, on: boolean) => { for (const e of [box, box.closest('.has-model')]) e?.classList.toggle('in-3d', on); };
/** For the tests: how far it is turned, and how much is drawn. */
const tell = () => { if (test && here && turning) { here.dataset.at = turning.at().toFixed(2); here.dataset.triangles = String(turning.triangles); } };

function leave() { watching?.stop(); watching = undefined; if (here) mark(here, false); here = undefined; canvas.remove(); }
/** The drawn pictures from now on. */
function stop() { off = true; ticket++; leave(); turning?.stop(); turning = undefined; }

async function bring(box: HTMLElement | null) {
  const mine = ++ticket; leave(); if (!box || off) return;
  try {
    const { show } = await import('../three/model.ts'); if (mine !== ticket) return;
    turning ??= await show(canvas, new URL(lesson.dataset.models!, location.href).href);
    await turning.open(box.dataset.model!, own(box)); if (mine !== ticket) return;
  } catch (e) {
    // No internet: the drawn picture stays, and the next card tries again. This phone cannot draw 3D: remember it.
    if ((e as Error).name === 'No3D') { set3d('slow'); stop(); }
    return;
  }
  here = box; box.append(canvas); size(); mark(box, true); tell();
  watching = pace(box, {
    draw: (now) => { turning!.draw(now); tell(); if (turning!.calm()) resting(); }, may: () => !still,
    fewer: () => { if (dots === 1) return false; dots = 1; size(); return true; }, slow: () => { set3d('slow'); stop(); },
  });
  still = false;
  const next = boxes[boxes.indexOf(box) + 1]; if (next) { turning.fetch(next.dataset.model!); const a = own(next); if (a) turning.fetch(a); }
}
/** Nobody has touched it for a while: it stands still, and the phone rests. A touch wakes it. */
let still = false;
function resting() { still = true; watching?.look(); }
function wake() { still = false; watching?.look(); }

// ---- The finger. Sideways turns the model; up and down still moves the page (touch-action in lesson.css). A turn never says the word and never changes the card.
let grip: { id: number; x: number; y: number; moved: boolean } | null = null, turned = false;
// After a pull a phone sends no click. So every new touch, wherever it is in the lesson, begins afresh.
lesson.addEventListener('pointerdown', (e) => { if (e.isPrimary) turned = false; }, true);
canvas.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) { grip = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; wake(); } });
canvas.addEventListener('pointermove', (e) => {
  if (!grip || e.pointerId !== grip.id || !turning) return; const x = e.clientX - grip.x, y = e.clientY - grip.y;
  if (!grip.moved) { if (Math.hypot(x, y) < 8) return; grip.moved = turned = true; canvas.setPointerCapture(grip.id); }
  turning.turn(x, y); tell(); grip.x = e.clientX; grip.y = e.clientY;
});
const letGo = () => { if (grip?.moved) turning?.letGo(); grip = null; };
for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(end, letGo);
// (A press on Enter has no detail. It always says the word.)
lesson.addEventListener('click', (e) => {
  if (!here) return; const on = e.target as Element, button = here.closest('button') ?? here; if (!button.contains(on)) return;
  if (turned && e.detail) { e.stopPropagation(); e.preventDefault(); } else { turning?.tap(); wake(); }
  turned = false;
}, true);
canvas.addEventListener('contextmenu', (e) => { if (grip) e.preventDefault(); });
// A call or another app can take the graphics away. That says nothing about the phone, so nothing is remembered.
canvas.addEventListener('webglcontextlost', () => { if (!off) stop(); });
addEventListener('resize', size);

async function start() {
  if (get3d() || !(await strongEnough())) return; // switched off or too slow on Home: also here the drawn pictures
  calm.addEventListener('change', () => { if (calm.matches) stop(); });
  lesson.addEventListener('card', (e) => { void bring((e.target as Element).querySelector<HTMLElement>('[data-model]')); });
  void bring(boxes.find((b) => b.offsetParent !== null) ?? null);
}
void start();
