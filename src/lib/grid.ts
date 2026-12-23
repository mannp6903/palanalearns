// The small coding puzzles: a board of 4 by 4 squares and a program of arrows. Used by the lessons and by "My own game".
export const SIZE = 4;
export const DIRS = ['R', 'D', 'L', 'U'] as const;
export type Dir = (typeof DIRS)[number];
export type Spot = [column: number, row: number];
export interface Board { from: Spot; to: Spot; blocks: Spot[] }

const MOVES: Record<Dir, Spot> = { R: [1, 0], D: [0, 1], L: [-1, 0], U: [0, -1] };
export const same = (a: Spot, b: Spot) => a[0] === b[0] && a[1] === b[1];
const free = (b: Board, [x, y]: Spot) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && !b.blocks.some((k) => same(k, [x, y]));
const step = ([x, y]: Spot, d: Dir): Spot => [x + MOVES[d][0], y + MOVES[d][1]];

/** Walks the program. `path` starts at the start. `hit` is the arrow that ran into a tree or the edge. */
export function walk(b: Board, program: readonly Dir[], repeat = false): { path: Spot[]; done: boolean; hit: number | null } {
  const path: Spot[] = [b.from];
  if (!program.length) return { path, done: false, hit: null };
  for (let i = 0; i < (repeat ? 40 : program.length); i++) {
    const next = step(path[path.length - 1], program[i % program.length]);
    if (!free(b, next)) return { path, done: false, hit: i % program.length };
    path.push(next);
    if (same(next, b.to)) return { path, done: true, hit: null };
  }
  return { path, done: false, hit: null };
}
/** The shortest way, or null when trees close every way. */
export function shortest(b: Board): Dir[] | null {
  const seen = new Set([b.from.join()]);
  let edge: { at: Spot; way: Dir[] }[] = [{ at: b.from, way: [] }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { at, way } of edge) for (const d of DIRS) {
      const to = step(at, d);
      if (!free(b, to) || seen.has(to.join())) continue;
      if (same(to, b.to)) return [...way, d];
      seen.add(to.join()); next.push({ at: to, way: [...way, d] });
    }
    edge = next;
  }
  return null;
}
