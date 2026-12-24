// How the kite flies. Only sums, no drawing, so it can be tested. Metres, measured from the kite's place in the sky.
import { KITE, project, RISE, roofs, unproject, VIEWS, type Point, type Shape } from './view.ts';

export interface Kite { x: number; y: number; vx: number; vy: number; /** Lean in radians, like Three.js: plus is to the left. */ roll: number }
/** The open air the kite may use: so far to each side, up and down. A child sees only the picture, so a roof reaches from its top down to the ground. */
export interface Room { side: number; up: number; down: number; /** Size of the kite. */ span?: number; roofs?: readonly { left: number; right: number; top: number }[]; /** Where the grass begins. */ ground?: number; /** How much of the usual swing in the wind. */ swing?: number }
type Spot = { x: number; y: number };
export const REST: Kite = { x: 0, y: 0, vx: 0, vy: 0, roll: 0 };

const between = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
/** So much air stays between a roof and the kite. */
const AIR = 0.3;
/** The lower edge of the kite, however it leans (a part of its size): points from the left side round to the right side. */
const EDGE = [[-0.5, -0.17], [-0.21, -0.6], [0, -0.62], [0.21, -0.6], [0.5, -0.17]] as const;
/** The lowest place for the middle of the kite above this spot, so that no part of it comes before a roof. */
function lowest(x: number, { roofs: all = [], span = 0, down }: Room): number {
  let least = -down;
  for (const r of all) {
    const from = r.left - AIR - x, to = r.right + AIR - x; let low = 0;
    for (let i = 1; i < EDGE.length; i++) {
      const [ax, ay] = EDGE[i - 1]!, [bx, by] = EDGE[i]!, a = Math.max(ax * span, from), b = Math.min(bx * span, to);
      if (a <= b) for (const q of [a, b]) low = Math.min(low, (ay + (by - ay) * ((q / span - ax) / (bx - ax))) * span);
    }
    if (low) least = Math.max(least, r.top + AIR - low);
  }
  return least;
}

/** The next moment. `hand` is where the finger holds the kite, or null when it flies free. */
export function stepKite(k: Kite, dt: number, time: number, hand: Spot | null, room: Room): Kite {
  let { x, y, vx, vy, roll } = k;
  const all = Math.min(Math.max(dt, 0), 0.12), parts = Math.max(1, Math.ceil(all * 60)), h = all / parts;
  // Free: a slow figure of eight in the wind. Held: straight to the finger, quicker.
  const { swing = 1 } = room, to = hand ?? { x: (Math.sin(time * 0.62) * 0.42 + Math.sin(time * 1.7) * 0.07) * swing, y: (Math.sin(time * 1.24) * 0.2 + Math.sin(time * 2.3) * 0.05) * swing };
  const [pull, brake] = hand ? [60, 13] : [7, 4.2];
  for (let i = 0; i < parts; i++) {
    vx += (pull * (to.x - x) - brake * vx) * h; vy += (pull * (to.y - y) - brake * vy) * h;
    const was = x; x += vx * h; y += vy * h;
    if (Math.abs(x) > room.side) { x = between(x, -room.side, room.side); vx = 0; }
    if (y > room.up) { y = room.up; vy = 0; }
    // Down to a roof: it glides along above it. Against the side of a house: it stays before it.
    let least = lowest(x, room);
    if (y < least && least - y > Math.abs(x - was) * 4 + 0.05) { x = was; vx = 0; least = lowest(x, room); }
    if (y < least) { y = least; vy = Math.max(vy, 0); }
    roll += (between(-vx * 0.055 - x * 0.03, -0.34, 0.34) - roll) * Math.min(1, 9 * h);
  }
  return { x, y, vx, vy, roll };
}

/** Which way the tail blows (radians): 0 hangs down, plus is to the right. Beside a house it blows towards the open middle, never over the roof. */
export function tailWind(x: number, { roofs: all = [] }: Room): number {
  const left = Math.max(-99, ...all.filter((r) => r.right < 0).map((r) => r.right)), right = Math.min(99, ...all.filter((r) => r.left > 0).map((r) => r.left));
  return 0.1 + Math.min(1.4, Math.max(0, left + 0.5 - x) * 1.5) - Math.min(1.6, Math.max(0, x - right + 0.5) * 1.5);
}
/** The tail: pieces of `piece` metres that hang on each other and wave in the wind. It stays above the roofs and the grass. */
export function stepTail(tail: Spot[], head: Spot, piece: number, dt: number, time: number, wind = 0, { roofs: all = [], ground = -99 }: Partial<Room> = {}): Spot[] {
  const h = Math.min(Math.max(dt, 0), 0.12), sin = Math.sin(wind), cos = Math.cos(wind); let last = head;
  return tail.map((p, i) => {
    const wave = Math.sin(time * 2.6 - i * 0.75) * 0.9 * piece * h * (1 + i * 0.35), x = p.x + 9 * piece * h * sin + wave * cos, y = p.y - 9 * piece * h * cos + wave * sin;
    const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy) || 1, s = Math.min(1, piece / d);
    const q = d < 1e-6 ? { x: last.x, y: last.y - piece } : { x: last.x + dx * s, y: last.y + dy * s };
    for (const r of all) if (q.x > r.left && q.x < r.right && q.y < r.top) { const aside = Math.min(q.x - r.left, r.right - q.x); if (r.top - q.y < aside) q.y = r.top; else q.x = q.x - r.left < r.right - q.x ? r.left : r.right; }
    q.y = Math.max(q.y, ground); return (last = q);
  });
}

/** So far to each side goes the kite, or its string would lie on a roof (metres). */
const FAR: Record<Shape, number> = { tall: 2.2, wide: 7 };
/** Everything about the kite of one child in one window: its place in the sky, its height and width in metres (`span`), one metre as a part of the picture's height, and its open air. */
export interface Flight { place: Point; span: number; metre: number; /** One piece of the tail. */ piece: number; room: Room }
export function flight(shape: Shape, who: keyof typeof KITE, up: number, aspect: number): Flight {
  const [x, y, z] = VIEWS[shape].spots.kite, place: Point = [x, y - KITE[who].drop + (up - 0.5) * RISE, z], metre = project(shape, place).size, span = KITE[who].wide / metre, m = 1 / metre;
  // The roofs as they look from the camera, at the depth of the kite.
  const seen = roofs(shape).map((r) => {
    const [a, b, c, d] = [[r.left, r.top], [r.left, 0.9], [r.right, r.top], [r.right, 0.9]].map(([u, v]) => unproject(shape, u!, v!, place[2]));
    return { left: Math.min(a!.x, b!.x) - x, right: Math.max(c!.x, d!.x) - x, top: a!.y - place[1] };
  });
  return { place, metre, span, piece: span * 0.082, room: {
    span, roofs: seen, ground: 0.2 - place[1], swing: shape === 'tall' ? 0.6 : 1,
    side: Math.max(1, Math.min((aspect / 2) * m - span * 0.36, FAR[shape])), up: Math.max(0.5, (project(shape, place).y - 0.12) * m - span * 0.52), down: place[1] - 2 - span * 0.62,
  } };
}
/** The string from the hand up to the kite: it hangs through a little, and the wind blows it to the right. */
export function stringOf(hand: Point, to: Point, bend: number, points = 26): Point[] {
  return Array.from({ length: points }, (_, i) => {
    const q = i / (points - 1), r = 1 - q;
    return [hand[0] * r * r + 2 * q * r * ((hand[0] + to[0]) / 2 + bend) + to[0] * q * q, hand[1] * r * r + 2 * q * r * ((hand[1] + to[1]) / 2 - 0.8) + to[1] * q * q, hand[2] * r + to[2] * q];
  });
}
/** How far the wind bends the string. Pulled to one side, it bends more to the other, round the corner of the house. */
export const stringBend = (x: number, time: number) => 1.6 + Math.sin(time * 0.7) * 0.2 - between(x, -2.2, 1.8) * 0.69;
