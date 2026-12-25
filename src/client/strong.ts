// Can this phone or computer show 3D easily? And while it does: is it still quick enough? Shared by the village on Home, the models in the lessons and the celebration.
/** Test site only: ?3d=keep shows 3D on any phone or computer, also when it is slow. */
export const test = document.documentElement.dataset.mode === 'test';
export const keep = test && new URLSearchParams(location.search).get('3d') === 'keep';
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
type Phone = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
export const { deviceMemory, connection } = navigator as Phone;

/** Asked beside the page (chip.ts), so the page never waits for the answer. No answer means no. */
const goodChip = () => new Promise<boolean>((done) => {
  try {
    const w = new Worker(new URL('./chip.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<boolean>) => { done(e.data); w.terminate(); }; w.onerror = () => done(false);
  } catch { done(false); }
});
export async function strongEnough(): Promise<boolean> {
  if (keep) return true;
  if (calm.matches) return false;
  if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== '4g')) return false;
  if (deviceMemory !== undefined && deviceMemory < 2) return false;
  return goodChip();
}

export interface Pace { /** Looks again if it should draw now. */ look(): void; stop(): void }
/** Draws only while the picture can be seen. Under 30 frames a second for 3 seconds: fewer dots first (`fewer` says if it could), then `slow`.
 *  Very slow from the start (fewer than 10 frames in the first 0.66 seconds): `slow` at once, so the phone is not kept busy.
 *  A fast screen (90 or 120 a second) is drawn every second time, so the phone stays cool. */
export function pace(el: Element, on: { draw(now: number): void; may?(): boolean; fewer(): boolean; slow(): void; rate?(n: number): void }): Pace {
  let running = 0, since = 0, count = 0, seen = false, first = true, drawn = 0;
  const step = (now: number) => {
    running = requestAnimationFrame(step); if (now - drawn < 13) return;
    drawn = now; on.draw(now);
    if (!running) return;
    if (!since) { since = now; count = 0; return; }
    count++;
    if (first && now - since > 660) { first = false; if (count <= 10 && !keep) { on.slow(); return; } }
    if (now - since < 3000) return;
    const rate = Math.round((count * 1000) / (now - since)); on.rate?.(rate); since = now; count = 0;
    if (rate < 30 && !keep && !on.fewer()) on.slow();
  };
  const look = () => {
    const go = seen && !document.hidden && (on.may?.() ?? true);
    if (go && !running) { since = 0; running = requestAnimationFrame(step); }
    if (!go && running) { cancelAnimationFrame(running); running = 0; }
  };
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; look(); });
  eye.observe(el); document.addEventListener('visibilitychange', look);
  return { look, stop() { eye.disconnect(); cancelAnimationFrame(running); running = 0; seen = false; document.removeEventListener('visibilitychange', look); } };
}
