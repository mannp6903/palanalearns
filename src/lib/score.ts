// Keeping score. Each ball is the runs made, or -1 for out. The last over may be a short one: it still counts as an over.
export const BALLS = 6;
export const total = (balls: readonly number[]) => balls.reduce((s, b) => s + Math.max(0, b), 0);
export const outs = (balls: readonly number[]) => balls.filter((b) => b < 0).length;
export const overs = (balls: readonly number[]): number[][] => Array.from({ length: Math.ceil(balls.length / BALLS) }, (_, i) => balls.slice(i * BALLS, (i + 1) * BALLS));
/** The way it is written on a score board: 2.3 is two overs and three balls. */
export const board = (balls: readonly number[]) => `${Math.floor(balls.length / BALLS)}.${balls.length % BALLS}`;
/** Runs in each over if every over had the same, with one figure after the point. */
export const average = (balls: readonly number[]) => Math.round((total(balls) / Math.max(1, overs(balls).length)) * 10) / 10;
/** Three different answers, the smallest first. */
export function answers(balls: readonly number[]): number[] {
  const right = average(balls), out = [right];
  for (const other of [total(balls), right + 2, right - 2, right + 4]) {
    const n = Math.round(other * 10) / 10;
    if (out.length < 3 && n >= 0 && !out.includes(n)) out.push(n);
  }
  return out.sort((a, b) => a - b);
}
