// Decides whether this phone or computer gets the 3D village, watches its speed, and goes back to the still picture when it is too slow.
// The page works the same without it: the kite and the places are ordinary page buttons (src/components/Map.astro).
import { height } from '../lib/path.ts';
import { shapeFor, type MapPlace, type Shape } from '../three/view.ts';
import type { Village } from '../three/village.ts';
import { get3d, lastAnimal, load, set3d } from './store.ts';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const hero = $('[data-map]'), frames = $('[data-frames]'), kite = $<HTMLAnchorElement>('[data-main]'), sail = $('[data-turn]');
/** Test site only: ?3d=keep shows 3D on any phone or computer, also when it is slow. */
const test = document.documentElement.dataset.mode === 'test';
const keep = test && new URLSearchParams(location.search).get('3d') === 'keep';
const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
type Phone = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
const { deviceMemory, connection } = navigator as Phone;

/** Asked beside the page (chip.ts), so the page never waits for the answer. No answer means no. */
const goodChip = () => new Promise<boolean>((done) => {
  try {
    const w = new Worker(new URL('./chip.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<boolean>) => { done(e.data); w.terminate(); }; w.onerror = () => done(false);
  } catch { done(false); }
});
async function strongEnough(): Promise<boolean> {
  if (calm.matches) return false;
  if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== '4g')) return false;
  if (deviceMemory !== undefined && deviceMemory < 2) return false;
  return goodChip();
}

let village: Village | undefined, watching: (() => void) | undefined, dots = 1;
/** Is 3D wanted now, and which of the two villages (for an upright or a wide window) is loading or running? */
let wanted = false, shape: Shape | undefined;
/** The next page is opening: nothing is drawn any more, so the phone has all its strength for that page. */
let leaving = false, look = () => {};
/** Counts every switch. A village that is still loading when the child taps again is thrown away, so there is never more than one. */
let turn = 0;
function buttons(on: boolean) {
  $('[data-switch-3d]').hidden = false;
  $('[data-to-3d]').hidden = on; $('[data-say-3d]').hidden = on; $('[data-to-2d]').hidden = !on; $('[data-say-2d]').hidden = !on;
}
/** Stops what runs or loads, and shows the still picture. */
function rest() {
  turn++;
  watching?.(); watching = undefined; village?.stop(); village = undefined;
  hero.classList.remove('in-3d', 'flying'); frames.hidden = true; sail.style.transform = ''; buttons(false);
  $('[data-village]').hidden = true;
}
function to2d() { wanted = false; rest(); }
async function to3d() {
  rest(); wanted = true; const mine = turn, wish = (shape = shapeFor(innerWidth)), animal = lastAnimal();
  // A canvas that has been drawn on in 3D cannot be used again, so every village gets its own.
  const el = $<HTMLCanvasElement>('[data-village]').cloneNode() as HTMLCanvasElement; let v: Village;
  try {
    const { load: build } = await import('../three/village.ts'); if (mine !== turn) return;
    v = await build(el, { shape: wish, rich: wish === 'wide' && mouse.matches && (deviceMemory ?? 8) >= 4, animal, up: animal ? height(load(animal)) : 0.5, from: hero.dataset.file! });
  } catch (e) {
    // No internet: the still picture stays, and the next turn of the phone or the next visit tries again. This phone cannot draw 3D: remember it.
    if (mine === turn && (e as Error).name === 'No3D') { set3d('slow'); to2d(); }
    return;
  }
  if (mine !== turn) { v.stop(); return; }
  village = v; $('[data-village]').replaceWith(el);
  // A call or another app can take the graphics away. That says nothing about the phone, so nothing is remembered: the next visit is 3D again.
  el.addEventListener('webglcontextlost', () => { if (village === v) to2d(); });
  dots = Math.min(devicePixelRatio, wish === 'tall' ? 1.5 : 2);
  const show = () => { const { x, y, turn: lean } = v.kiteAt(); sail.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${lean.toFixed(2)}deg)`; };
  v.far([...document.querySelectorAll<HTMLElement>('[data-spot].far')].map((p) => p.dataset.spot as MapPlace));
  el.hidden = false; v.resize(hero.clientWidth, hero.clientHeight, dots); v.draw(performance.now()); show(); hero.classList.add('in-3d'); buttons(true);
  if (test) { hero.dataset.triangles = String(v.triangles); hero.dataset.shape = wish; frames.hidden = false; }

  // Draws only while the picture can be seen. Under 30 frames a second for 3 seconds: fewer dots first, then the still picture, and remember it.
  // Very slow from the start (fewer than 10 frames in the first 0.66 seconds): back at once, so the phone is not kept busy.
  // A fast screen (90 or 120 a second) is drawn every second time, so the phone stays cool.
  let running = 0, since = 0, count = 0, seen = false, first = true, drawn = 0;
  const step = (now: number) => {
    running = requestAnimationFrame(step); if (now - drawn < 13) return;
    drawn = now; v.draw(now); show();
    if (!since) { since = now; count = 0; return; }
    count++;
    if (first && now - since > 660) { first = false; if (count <= 10 && !keep) { set3d('slow'); to2d(); return; } }
    if (now - since < 3000) return;
    const rate = Math.round((count * 1000) / (now - since)); frames.textContent = String(rate); since = now; count = 0;
    if (rate >= 30 || keep) return;
    if (dots > 1) { dots = 1; size(); } else { set3d('slow'); to2d(); }
  };
  const check = () => {
    const go = seen && !document.hidden && !leaving;
    if (go && !running) { since = 0; running = requestAnimationFrame(step); }
    if (!go && running) { cancelAnimationFrame(running); running = 0; }
  };
  look = check;
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; check(); });
  eye.observe(hero); document.addEventListener('visibilitychange', check);
  watching = () => { look = () => {}; eye.disconnect(); cancelAnimationFrame(running); running = 0; seen = false; document.removeEventListener('visibilitychange', check); };
}
const size = () => village?.resize(hero.clientWidth, hero.clientHeight, dots);
/** The phone is turned, or the window gets another size: also while the village is still loading. */
addEventListener('resize', () => { if (wanted && shapeFor(innerWidth) !== shape) void to3d(); else size(); });

// ---- The finger pulls the kite. A swipe up or down still moves the page (touch-action in home.css). A pull never opens the lesson.
let grip: { id: number; x: number; y: number; from: { x: number; y: number }; moved: boolean } | null = null, pulled = false;
kite.addEventListener('pointerdown', (e) => { pulled = false; if (village && e.isPrimary && e.button === 0) grip = { id: e.pointerId, x: e.clientX, y: e.clientY, from: village.kiteAt(), moved: false }; });
addEventListener('pointermove', (e) => {
  if (village && mouse.matches) { const b = hero.getBoundingClientRect(); village.look(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1); }
  if (!grip || e.pointerId !== grip.id || !village) return;
  const x = e.clientX - grip.x, y = e.clientY - grip.y;
  if (!grip.moved && Math.hypot(x, y) > 8) { grip.moved = pulled = true; hero.classList.add('held'); kite.setPointerCapture(grip.id); }
  if (grip.moved) village.pull(grip.from.x + x, grip.from.y + y);
});
const letGo = () => { if (grip) village?.letGo(); grip = null; hero.classList.remove('held'); };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
// (A press on Enter has no detail. It always opens the lesson.)
kite.addEventListener('click', (e) => { if (hero.classList.contains('flying') || (pulled && e.detail)) e.preventDefault(); pulled = false; });
// A finger that holds the kite for a while wants to pull it, not to see the menu of the browser.
kite.addEventListener('contextmenu', (e) => { if (grip) e.preventDefault(); });
kite.addEventListener('dragstart', (e) => e.preventDefault());

// ---- A tap on a place: the camera flies there, then the page opens. The first tap counts.
hero.addEventListener('click', (e) => {
  const on = e.target as Element, a = on.closest<HTMLAnchorElement>('.place-main');
  if (!village) return;
  if (!a) { if (!on.closest('a, button')) { const b = hero.getBoundingClientRect(); village.poke(e.clientX - b.left, e.clientY - b.top); } return; }
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // a new tab: nothing to fly to
  e.preventDefault(); if (hero.classList.contains('flying')) return;
  hero.classList.add('flying');
  void Promise.race([village.flyTo(a.closest<HTMLElement>('[data-spot]')!.dataset.spot as MapPlace), new Promise((ok) => { setTimeout(ok, 1100); })]).then(() => { leaving = true; look(); location.href = a.href; setTimeout(back, 8000); });
});
// Back from that page, or the page does not come for 8 seconds: the village stands as before.
function back() { hero.classList.remove('flying'); village?.home(); leaving = false; look(); }
addEventListener('pageshow', back);

async function start() {
  if (!keep && !(await strongEnough())) return;
  buttons(false);
  $('[data-to-3d]').addEventListener('click', () => { set3d(null); void to3d(); });
  $('[data-to-2d]').addEventListener('click', () => { set3d('off'); to2d(); });
  calm.addEventListener('change', () => { if (calm.matches) to2d(); });
  if (!get3d()) void to3d();
}
void start(); // Home loads this file only after the page is ready (home.ts).
