// The owner's rule: never a kite over a roof. A child sees only the picture, so this is measured in the picture:
// whatever a finger does, no part of the kite, its tail or its string lies on a roof.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spool } from '../../src/three/cast.ts';
import { flight, REST, stepKite, stepTail, stringBend, stringOf, tailWind } from '../../src/three/kite.ts';
import { LOW, momentAt, near } from '../../src/three/party.ts';
import { arrive, MAP_PLACES, project, roofCorners, roofs, VIEWS, type Point, type Shape } from '../../src/three/view.ts';

const CORNERS = [[0, 0.52], [0.5, 0], [0, -0.62], [-0.5, 0]] as const;
/** Smallest and biggest phones, tablets and computers: width and height of the village on the page. */
const WINDOWS: [Shape, number, number][] = [['tall', 320, 659], ['tall', 360, 640], ['tall', 360, 740], ['tall', 412, 760], ['tall', 690, 760], ['wide', 700, 520], ['wide', 844, 523], ['wide', 1280, 794], ['wide', 1920, 1080], ['wide', 2560, 1080]];
/** Pulls the kite to a point (parts of the picture's height), lets go, and looks at every moment. */
function fly(shape: Shape, w: number, h: number, who: 'known' | 'fresh', up: number, to: [number, number] | null): string[] {
  const { place, span, metre, piece, room } = flight(shape, who, up, w / h), hand = spool(shape, who === 'known').string, houses = roofs(shape), bad = new Map<string, number>();
  let k = { ...REST }, tail = Array.from({ length: 8 }, (_, i) => ({ x: 0, y: -span * 0.62 - piece * (i + 1) })), t = 0;
  const look = (what: string, x: number, y: number, z = place[2]) => {
    const p = project(shape, [x, y, z]); if (Math.abs(p.x) > w / h / 2) return; // beyond the edge of the window
    for (const r of houses) { const in3 = Math.min(p.x - r.left, r.right - p.x, p.y - r.top); if (in3 > 0.002) bad.set(what, Math.max(bad.get(what) ?? 0, in3)); }
  };
  for (const [seconds, finger] of to ? [[0.4, null], [1.6, to], [2.2, null]] as const : [[12, null]] as const) for (let end = t + seconds; t < end; t += 1 / 30) {
    k = stepKite(k, 1 / 30, t, finger && { x: finger[0] / metre, y: finger[1] / metre }, room);
    const sin = Math.sin(k.roll), cos = Math.cos(k.roll), at = ([x, y]: readonly [number, number]) => ({ x: k.x + (x * cos - y * sin) * span, y: k.y + (x * sin + y * cos) * span }), tip = at(CORNERS[2]);
    tail = stepTail(tail, tip, piece, 1 / 30, t, tailWind(k.x, room), room);
    CORNERS.forEach((c, i) => { const a = at(c), b = at(CORNERS[(i + 1) % 4]!); for (let q = 0; q < 1; q += 0.125) look('kite', place[0] + a.x + (b.x - a.x) * q, place[1] + a.y + (b.y - a.y) * q); });
    tail.forEach((p) => look('tail', place[0] + p.x, place[1] + p.y));
    const end3 = [place[0] + k.x + sin * span * 0.4, place[1] + k.y - cos * span * 0.4, place[2] - 0.25] as const;
    for (const p of stringOf(hand, end3, stringBend(k.x, t))) look('string', ...p);
  }
  return [...bad].map(([what, much]) => `${what} ${Math.round(much * h)}px`);
}
for (const [shape, w, h] of WINDOWS) test(`the kite never lies on a roof: ${w} x ${h}`, () => {
  const wrong: string[] = [];
  for (const who of ['known', 'fresh'] as const) for (const up of who === 'known' ? [0, 0.5, 1] : [0.5]) {
    for (const p of fly(shape, w, h, who, up, null)) wrong.push(`${who} ${up} in the wind: ${p}`);
    for (const x of [-0.9, -0.4, -0.25, -0.12, -0.05, 0, 0.05, 0.12, 0.25, 0.4, 0.9]) for (const y of [-0.6, -0.3, -0.12, 0, 0.12]) for (const p of fly(shape, w, h, who, up, [x, y])) wrong.push(`${who} ${up} pulled to ${x}, ${y}: ${p}`);
  }
  assert.deepEqual(wrong.slice(0, 6), [], `${wrong.length} ways`);
});
test('a computer child can still pull the kite far: to both sides, and down between the houses', () => {
  const { room, metre } = flight('wide', 'known', 0.5, 1.6), at = (x: number, y: number) => { let k = { ...REST }; for (let t = 0; t < 2; t += 1 / 60) k = stepKite(k, 1 / 60, t, { x: x / metre, y: y / metre }, room); return { x: k.x * metre, y: k.y * metre }; };
  assert.ok(at(-0.3, 0).x < -0.25 && at(0.3, 0).x > 0.25); assert.ok(at(0.02, -0.15).y < -0.13, JSON.stringify(at(0.02, -0.15)));
});

// ---- The celebration at the end of a stage: the camera flies back from a place, so the roofs lie elsewhere in the picture at every moment.
type Dot = { x: number; y: number };
const mix = (a: Point, b: Point, q: number) => a.map((v, i) => v + (b[i]! - v) * q) as unknown as Point;
/** The outline round some points, and how deep a point lies in it. */
function outline(points: Dot[]): Dot[] {
  const all = [...points].sort((a, b) => a.x - b.x || a.y - b.y), side = (o: Dot, a: Dot, b: Dot) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: Dot[]) => { const h: Dot[] = []; for (const p of list) { while (h.length > 1 && side(h.at(-2)!, h.at(-1)!, p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(all), ...half([...all].reverse())];
}
const deep = (o: Dot[], p: Dot) => Math.min(...o.map((a, i) => { const b = o[(i + 1) % o.length]!; return ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y); }));
for (const [shape, w, h] of [['tall', 320, 528], ['tall', 360, 740], ['tall', 600, 688], ['wide', 820, 1120], ['wide', 1366, 768], ['wide', 2560, 1080]] as const) test(`in the celebration the kite never comes before a roof, also while the camera flies: ${w} x ${h}`, () => {
  const wrong: string[] = [];
  for (const from of [...MAP_PLACES, null]) for (const up of [0, 0.5, 1]) {
    const home = VIEWS[shape], { place, span, piece, room } = flight(shape, 'known', up, w / h), start = from ? LOW.place : LOW.near, begin = from ? arrive(shape, from) : near(shape, h > w), bad = new Map<string, number>();
    let k = { ...REST, y: start }, tail = Array.from({ length: 8 }, (_, i) => ({ x: 0, y: -span * 0.62 - piece * (i + 1) }));
    for (let t = 0; t < 10; t += 1 / 30) {
      const m = momentAt(t, room.side, start); k = stepKite(k, t ? 1 / 30 : 0, t, m.hand, room);
      const roll = k.roll + m.spin, big = span * m.kite, sin = Math.sin(roll), cos = Math.cos(roll), at = ([x, y]: readonly [number, number]) => ({ x: k.x + (x * cos - y * sin) * big, y: k.y + (x * sin + y * cos) * big });
      tail = stepTail(tail, at(CORNERS[2]), piece * m.kite, 1 / 30, t, tailWind(k.x, room), room); if (!m.kite) continue; // not there yet
      const camera = { eye: mix(begin.eye, home.eye, m.back), look: mix(begin.look, home.look, m.back) }, seen = (p: Point) => project(shape, p, camera);
      const houses = roofCorners(shape).map((c) => c.map(seen)).filter((c) => c.every((p) => p.size > 0)).map(outline);
      const look = (what: string, p: Dot) => { const q = seen([place[0] + p.x, place[1] + p.y, place[2]]); if (q.size < 0 || Math.abs(q.x) > w / h / 2 || q.y < 0 || q.y > 1) return; for (const o of houses) { const d = deep(o, q); if (d > 0.004) bad.set(what, Math.max(bad.get(what) ?? 0, d)); } };
      CORNERS.forEach((c, i) => { const n = CORNERS[(i + 1) % 4]!; for (let q = 0; q < 1; q += 0.125) for (const s of [1, 0.6, 0.2]) look('kite', at([(c[0] + (n[0] - c[0]) * q) * s, (c[1] + (n[1] - c[1]) * q) * s])); });
      for (const p of tail) look('tail', p);
    }
    for (const [what, much] of bad) wrong.push(`from ${from ?? 'the animal'}, ${up}: ${what} ${Math.round(much * h)}px`);
  }
  assert.deepEqual(wrong.slice(0, 6), [], `${wrong.length} ways`);
});
test('in the celebration the kite is there for its climb and its loop, and stays', () => {
  for (const start of [LOW.place, LOW.near]) { let was = 0; for (let t = 0; t < 12; t += 0.1) { const { kite } = momentAt(t, 2, start); assert.ok(kite >= was, 'it never gets smaller'); was = kite; if (t > 3.2 || start === LOW.near) assert.equal(kite, 1, `${start} at ${t.toFixed(1)}`); } }
});
