// How the kite on Home moves: it swings a little in the wind, follows a finger, and always comes home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REST, stepKite, stepTail, type Kite, type Room } from '../../src/three/kite.ts';

const room: Room = { side: 4, up: 1.5, down: 6 };
/** Lets time pass in pictures of 1/60 second (or the given length). */
function pass(k: Kite, seconds: number, hand: { x: number; y: number } | null = null, one = 1 / 60, seen?: (k: Kite) => void): Kite {
  for (let t = 0; t < seconds; t += one) { k = stepKite(k, one, t, hand, room); seen?.(k); }
  return k;
}
const away = (k: Kite) => Math.hypot(k.x, k.y);

test('in the wind it moves all the time, but stays near its place', () => {
  let most = 0, least = 9; pass(REST, 20, null, 1 / 60, (k) => { most = Math.max(most, away(k)); least = Math.min(least, k.x); });
  assert.ok(most <= 0.6, String(most)); assert.ok(least < -0.1, 'it does not move');
});
test('it follows the finger', () => {
  const k = pass(REST, 1, { x: -3, y: -2 }); assert.ok(Math.hypot(k.x + 3, k.y + 2) < 0.7, JSON.stringify(k));
});
test('it never goes lower, higher or further to the side than the open air it has', () => {
  for (const hand of [{ x: 90, y: -90 }, { x: -90, y: 90 }]) pass(REST, 3, hand, 1 / 30, (k) => {
    assert.ok(Math.abs(k.x) <= room.side && k.y >= -room.down && k.y <= room.up, JSON.stringify(k));
  });
});
test('when the finger lets go it is home again within 3 seconds, and stays in the open air on the way', () => {
  let k = pass(REST, 1.5, { x: 4, y: -6 });
  k = pass(k, 3, null, 1 / 60, (q) => assert.ok(Math.abs(q.x) <= room.side && q.y >= -room.down && q.y <= room.up, JSON.stringify(q)));
  assert.ok(away(k) < 1, JSON.stringify(k));
});
test('a slow phone or a long pause does not throw it away', () => {
  const k = stepKite({ x: 3, y: -4, vx: 5, vy: 5, roll: 0 }, 5, 0, null, room); assert.ok(away(k) < 6 && Number.isFinite(k.roll));
  assert.ok(away(pass({ x: 3, y: -4, vx: 0, vy: 0, roll: 0 }, 4, null, 1 / 12)) < 1);
});
test('it leans to the side it flies to, and never turns over', () => {
  assert.ok(stepKite({ ...REST, vx: 8 }, 1 / 60, 0, null, room).roll < 0); // to the right: the top leans right
  pass(REST, 3, { x: 90, y: -90 }, 1 / 60, (k) => assert.ok(Math.abs(k.roll) < 0.6));
});

test('the tail hangs on the kite: no piece gets longer, and it hangs down when the kite is still', () => {
  let tail = Array.from({ length: 8 }, () => ({ x: 0, y: 0 }));
  for (let i = 0; i < 240; i++) tail = stepTail(tail, { x: 2, y: 1 }, 0.5, 1 / 60, i / 60);
  let last = { x: 2, y: 1 };
  for (const p of tail) { const d = Math.hypot(p.x - last.x, p.y - last.y); assert.ok(d < 0.501, String(d)); last = p; }
  assert.ok(last.y < 1 - 3, `it hangs only to ${last.y}`); assert.ok(Math.abs(last.x - 2) < 1.6);
});
