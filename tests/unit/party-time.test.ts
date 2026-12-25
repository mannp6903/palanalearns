// What happens when in the 3D celebration. Only sums.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { END, momentAt } from '../../src/three/party.ts';

const all = Array.from({ length: 200 }, (_, i) => ({ t: i / 10, ...momentAt(i / 10, 1.2) }));
test('the camera begins at the place of the stage and comes home, without turning back', () => {
  assert.equal(all[0]!.back, 0); all.forEach((m, i) => assert.ok(!i || m.back >= all[i - 1]!.back)); assert.equal(momentAt(3.2, 1).back, 1);
});
test('the kite starts low, makes one loop, climbs, and is free at the end', () => {
  assert.ok(momentAt(0, 1.2).hand!.y < -3); assert.ok(Math.max(...all.map((m) => m.hand?.y ?? 0)) > 0.4); assert.equal(momentAt(END, 1.2).hand, null);
  assert.ok(Math.abs(momentAt(END, 1.2).spin + 2 * Math.PI) < 1e-6 || momentAt(END, 1.2).spin === 0); for (const m of all) assert.ok(!m.hand || Math.abs(m.hand.x) <= 1.2 + 1e-9);
});
test('the kite and the animal never jump from one place to another', () => {
  all.forEach((m, i) => { const l = all[i - 1]; if (!l) return; assert.ok(Math.abs(m.hop - l.hop) < 0.45, `hop at ${m.t}`); if (m.hand && l.hand) assert.ok(Math.hypot(m.hand.x - l.hand.x, m.hand.y - l.hand.y) < 0.9, `kite at ${m.t}`); });
});
test('at the end everything is calm', () => { for (const t of [END, END + 5, END + 60]) { const m = momentAt(t, 1); assert.equal(m.hop, 0); assert.equal(m.hand, null); assert.equal(m.open, true); assert.ok(m.show > 50, 'the thing of the stage rests'); } });
