// How the kite flies. Only sums, no drawing, so it can be tested. Metres, measured from the kite's place in the sky.
export interface Kite { x: number; y: number; vx: number; vy: number; /** Lean in radians, like Three.js: plus is to the left. */ roll: number }
/** The open air the kite may use: so far to each side, up and down. */
export interface Room { side: number; up: number; down: number }
type Spot = { x: number; y: number };
export const REST: Kite = { x: 0, y: 0, vx: 0, vy: 0, roll: 0 };

const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/** The next moment. `hand` is where the finger holds the kite, or null when it flies free. */
export function stepKite(k: Kite, dt: number, time: number, hand: Spot | null, room: Room): Kite {
  let { x, y, vx, vy, roll } = k;
  const all = Math.min(Math.max(dt, 0), 0.12), parts = Math.max(1, Math.ceil(all * 60)), h = all / parts;
  // Free: a slow figure of eight in the wind. Held: straight to the finger, quicker.
  const to = hand ?? { x: Math.sin(time * 0.62) * 0.42 + Math.sin(time * 1.7) * 0.07, y: Math.sin(time * 1.24) * 0.2 + Math.sin(time * 2.3) * 0.05 };
  const [pull, brake] = hand ? [60, 13] : [7, 4.2];
  for (let i = 0; i < parts; i++) {
    vx += (pull * (to.x - x) - brake * vx) * h; vy += (pull * (to.y - y) - brake * vy) * h;
    x += vx * h; y += vy * h;
    if (Math.abs(x) > room.side) { x = between(x, -room.side, room.side); vx = 0; }
    if (y > room.up || y < -room.down) { y = between(y, -room.down, room.up); vy = 0; }
    roll += (between(-vx * 0.055 - x * 0.03, -0.55, 0.55) - roll) * Math.min(1, 9 * h);
  }
  return { x, y, vx, vy, roll };
}

/** The tail: pieces of `piece` metres that hang on each other and wave in the wind. */
export function stepTail(tail: Spot[], head: Spot, piece: number, dt: number, time: number): Spot[] {
  const h = Math.min(Math.max(dt, 0), 0.12); let last = head;
  return tail.map((p, i) => {
    const x = p.x + Math.sin(time * 2.6 - i * 0.75) * 0.9 * piece * h * (1 + i * 0.35), y = p.y - 9 * piece * h;
    const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy) || 1, s = Math.min(1, piece / d);
    return (last = d < 1e-6 ? { x: last.x, y: last.y - piece } : { x: last.x + dx * s, y: last.y + dy * s });
  });
}
