// Answers to the arrow puzzles, for tests and screenshots only.
import { DIRS, walk, type Board, type Dir } from '../../src/lib/grid.ts';
/** The shortest pattern that reaches the goal when it is done again and again. */
export function loop(b: Board, most = 3): Dir[] | null {
  for (let n = 1; n <= most; n++) for (let k = 0; k < 4 ** n; k++) {
    const p = Array.from({ length: n }, (_, i) => DIRS[Math.floor(k / 4 ** i) % 4]);
    if (walk(b, p, true).done) return p;
  }
  return null;
}
/** The one arrow to turn in a program that does not work, or null when one is not enough. */
export function fixed(b: Board, program: readonly Dir[]): { at: number; to: Dir } | null {
  for (const at of program.keys()) for (const to of DIRS) if (to !== program[at] && walk(b, program.map((d, i) => (i === at ? to : d))).done) return { at, to };
  return null;
}
