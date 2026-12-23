// A very small AI that really learns. It turns each drawing into 16 by 16 numbers and remembers it with its name.
// A new drawing gets the name of the remembered drawings that look most like it ("nearest neighbours").
// It runs only on the phone, needs no internet, and knows nothing but what the child showed it.
export const GRID = 16;
/** Strokes as lists of x, y from 0 to 100, like the ones from src/client/paper.ts. */
export type Strokes = number[][];

function points(strokes: Strokes): [number, number][] {
  const out: [number, number][] = [];
  for (const s of strokes) {
    if (s.length === 2) out.push([s[0], s[1]]);
    for (let i = 2; i < s.length; i += 2) {
      const [x0, y0, x1, y1] = [s[i - 2], s[i - 1], s[i], s[i + 1]];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
    }
  }
  return out;
}
/** How wide or high the drawing is, from 0 to 100. */
export function extent(strokes: Strokes): number {
  const p = points(strokes);
  if (!p.length) return 0;
  const [xs, ys] = [p.map((a) => a[0]), p.map((a) => a[1])];
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
}
/** The drawing as 256 figures from 0 (empty) to 9 (full). Where it was drawn and how big does not matter, only its shape. */
export function look(strokes: Strokes): string {
  const p = points(strokes);
  if (!p.length) return '0'.repeat(GRID * GRID);
  const [xs, ys] = [p.map((a) => a[0]), p.map((a) => a[1])];
  const [left, top] = [Math.min(...xs), Math.min(...ys)], [w, h] = [Math.max(...xs) - left, Math.max(...ys) - top], size = Math.max(w, h, 1);
  const cells = new Float32Array(GRID * GRID), room = GRID - 3;
  for (const [x, y] of p) {
    const cx = ((x - left + (size - w) / 2) / size) * room + 1, cy = ((y - top + (size - h) / 2) / size) * room + 1;
    // A soft pen, so that two drawings that are almost the same count as almost the same.
    for (let gy = Math.max(0, Math.floor(cy) - 1); gy <= Math.min(GRID - 1, Math.floor(cy) + 2); gy++)
      for (let gx = Math.max(0, Math.floor(cx) - 1); gx <= Math.min(GRID - 1, Math.floor(cx) + 2); gx++) {
        const v = Math.exp(-((gx - cx) ** 2 + (gy - cy) ** 2) / 1.3);
        if (v > cells[gy * GRID + gx]) cells[gy * GRID + gx] = v;
      }
  }
  return [...cells].map((v) => Math.min(9, Math.round(v * 9))).join('');
}
/** 1 = the same picture, 0 = nothing in common. */
export function alike(a: string, b: string): number {
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { const x = +a[i], y = +b[i]; ab += x * y; aa += x * x; bb += y * y; }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}
/** For each of the two things, the two remembered drawings that look most like this one. The better pair wins. */
export function guess(seen: readonly (readonly [0 | 1, string])[], picture: string): 0 | 1 {
  const score = ([0, 1] as const).map((thing) => {
    const best = seen.filter(([t]) => t === thing).map(([, p]) => alike(p, picture)).sort((a, b) => b - a).slice(0, 2);
    return best.length ? best.reduce((a, b) => a + b, 0) / best.length : 0;
  });
  return score[1] > score[0] ? 1 : 0;
}
