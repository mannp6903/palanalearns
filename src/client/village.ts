// Decides whether this phone gets the 3D village, watches its speed, and switches back to the 2D map when it is too slow.
// The page works the same without it: the map buttons are ordinary page buttons (src/components/Map.astro).
import { get3d, set3d } from './store.ts';
import type { Place, Village } from '../three/village.ts';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const map = $('[data-map]'), frames = $('[data-frames]');
/** Test site only: ?3d=keep shows 3D on any phone or computer, also when it is slow. */
const test = document.documentElement.dataset.mode === 'test';
const keep = test && new URLSearchParams(location.search).get('3d') === 'keep';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
type Phone = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };

/** Asked beside the page (chip.ts), so the page never waits for the answer. No answer means no. */
const goodChip = () => new Promise<boolean>((done) => {
  try {
    const w = new Worker(new URL('./chip.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<boolean>) => { done(e.data); w.terminate(); }; w.onerror = () => done(false);
  } catch { done(false); }
});
async function strongEnough(): Promise<boolean> {
  if (calm.matches) return false;
  const { deviceMemory, connection } = navigator as Phone;
  if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== '4g')) return false;
  if (deviceMemory !== undefined && deviceMemory < 2) return false;
  return goodChip();
}

let village: Village | undefined, watching: (() => void) | undefined;
/** Counts every switch. A village that is still loading when the child taps again is thrown away, so there is never more than one. */
let turn = 0;
function buttons(on: boolean) {
  $('[data-switch-3d]').hidden = false;
  $('[data-to-3d]').hidden = on; $('[data-say-3d]').hidden = on; $('[data-to-2d]').hidden = !on; $('[data-say-2d]').hidden = !on;
}
function to2d() {
  turn++;
  watching?.(); watching = undefined; village?.stop(); village = undefined;
  map.classList.remove('in-3d'); frames.hidden = true; buttons(false);
  // A canvas that has been drawn on in 3D cannot be used again.
  const fresh = $<HTMLCanvasElement>('[data-village]').cloneNode() as HTMLCanvasElement; fresh.hidden = true; $('[data-village]').replaceWith(fresh);
}
async function to3d() {
  const mine = ++turn;
  let make: typeof import('../three/village.ts').village;
  try { ({ village: make } = await import('../three/village.ts')); } catch { return; } // no internet: the simple village stays
  if (mine !== turn || village) return;
  const el = $<HTMLCanvasElement>('[data-village]');
  try { village = make(el); } catch { set3d('slow'); to2d(); return; }
  const v = village;
  el.addEventListener('webglcontextlost', () => { if (village === v) { set3d('slow'); to2d(); } });
  const size = () => {
    const frame = el.getBoundingClientRect();
    v.resize((['home', 'school', 'lake', 'bus'] as const).map((id): Place => ({ id, box: $(`.at-${id} .place-pic`).getBoundingClientRect() })), frame);
  };
  el.hidden = false; size(); v.draw(0); map.classList.add('in-3d'); buttons(true);
  if (test) { map.dataset.triangles = String(v.triangles); frames.hidden = false; }

  // Draws only while the map can be seen. Under 30 frames a second for 3 seconds: back to 2D, and remember it.
  // Very slow from the start (under 15 a second in the first 10 frames): back at once, so the phone is not kept busy.
  let running = 0, since = 0, count = 0, seen = false, first = true;
  const step = (now: number) => {
    running = requestAnimationFrame(step); v.draw(now);
    if (!since) { since = now; count = 0; return; }
    count++;
    if (first && count === 10) { first = false; if (now - since > 660 && !keep) { set3d('slow'); to2d(); return; } }
    if (now - since < 3000) return;
    const rate = Math.round((count * 1000) / (now - since)); frames.textContent = String(rate); since = now; count = 0;
    if (rate < 30 && !keep) { set3d('slow'); to2d(); }
  };
  const check = () => {
    const go = seen && !document.hidden;
    if (go && !running) { since = 0; running = requestAnimationFrame(step); }
    if (!go && running) { cancelAnimationFrame(running); running = 0; }
  };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; check(); });
  eye.observe(map); document.addEventListener('visibilitychange', check); addEventListener('resize', size);
  watching = () => { eye.disconnect(); cancelAnimationFrame(running); running = 0; seen = false; document.removeEventListener('visibilitychange', check); removeEventListener('resize', size); };
}

async function start() {
  if (!keep && !(await strongEnough())) return;
  buttons(false);
  $('[data-to-3d]').addEventListener('click', () => { set3d(null); void to3d(); });
  $('[data-to-2d]').addEventListener('click', () => { set3d('off'); to2d(); });
  calm.addEventListener('change', () => { if (calm.matches) to2d(); });
  if (!get3d()) void to3d();
}
void start(); // Home loads this file only after the page is ready (home.ts).
