// The camera numbers that the page, the still picture and the 3D village share (src/three/view.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP_PLACES, project, shapeFor, unproject, VIEWS, WIDE_FROM, type Shape } from '../../src/three/view.ts';

const shapes = ['tall', 'wide'] as const;
const at = (shape: Shape, spot: keyof typeof VIEWS.tall.spots) => project(shape, VIEWS[shape].spots[spot]);

for (const shape of shapes) test(`${shape}: the camera looks at the middle of the picture`, () => {
  const p = project(shape, VIEWS[shape].look);
  assert.ok(Math.abs(p.x) < 1e-9 && Math.abs(p.y - 0.5) < 1e-9, JSON.stringify(p));
});
test('a thing further to the right is further right in the picture, a higher thing is higher', () => {
  for (const shape of shapes) {
    const a = project(shape, [0, 0, 0]);
    assert.ok(project(shape, [2, 0, 0]).x > a.x); assert.ok(project(shape, [0, 2, 0]).y < a.y); assert.ok(project(shape, [0, 0, 3]).y > a.y);
    assert.ok(project(shape, [0, 0, 3]).size > a.size, 'what is near is bigger');
  }
});
test('tall: every place fits on the smallest phone (320px wide, picture 640px high)', () => {
  // A place with its name and speaker is 46% of the width: 148px.
  for (const id of MAP_PLACES) { const { x } = at('tall', id); assert.ok(Math.abs(x) * 640 + 74 <= 160, `${id} ${x}`); }
});
test('wide: every place fits in the narrowest wide picture (700px wide, 520px high)', () => {
  for (const id of MAP_PLACES) { const { x } = at('wide', id); assert.ok(Math.abs(x) * 520 + 110 <= 350, `${id} ${x}`); }
});
for (const shape of shapes) test(`${shape}: names never touch each other, and stand on the land`, () => {
  for (const a of MAP_PLACES) {
    const p = at(shape, a); assert.ok(p.y > 0.6 && p.y < 0.93, `${a} ${p.y}`);
    for (const b of MAP_PLACES) if (a < b) { const q = at(shape, b); assert.ok(Math.abs(p.x - q.x) >= 0.23 || Math.abs(p.y - q.y) >= 0.2, `${a} and ${b}`); }
  }
});
for (const shape of shapes) test(`${shape}: the kite flies in the open sky, high over the open field, away from every roof`, () => {
  const kite = VIEWS[shape].spots.kite, p = at(shape, 'kite');
  assert.ok(Math.abs(p.x) < 0.01 && p.y > 0.24 && p.y < 0.36, JSON.stringify(p));
  assert.ok(kite[1] > 9, 'higher than every roof and tree');
});
test('the child stands in the middle, between the places', () => {
  for (const shape of shapes) { const p = at(shape, 'child'); assert.ok(Math.abs(p.x) < 0.02 && p.y > 0.68 && p.y < 0.84, `${shape} ${p.y}`); }
});
test('narrow windows get the tall picture, wide windows the wide one', () => {
  assert.equal(shapeFor(360), 'tall'); assert.equal(shapeFor(WIDE_FROM - 1), 'tall'); assert.equal(shapeFor(WIDE_FROM), 'wide'); assert.equal(shapeFor(1920), 'wide');
});

test('the kite flies above the open field beside the child: not over the road, not over a roof', () => {
  for (const shape of ['tall', 'wide'] as const) {
    const { kite, child, home, school } = VIEWS[shape].spots;
    assert.ok(Math.hypot(kite[0] - child[0], kite[2] - child[2]) < 1.5, `${shape}: the kite is not above the child`);
    assert.ok(kite[1] > 8, `${shape}: the kite is too low`);
    for (const roof of [home, school]) assert.ok(Math.abs(kite[0] - roof[0]) > 3, `${shape}: the kite is near a roof`);
  }
});
test('the way back: a point of the picture is found again in the village', () => {
  for (const shape of shapes) for (const point of [[3, 7, -1], [-5, 2, -0.7]] as const) { const p = project(shape, point), back = unproject(shape, p.x, p.y, point[2]); assert.ok(Math.abs(back.x - point[0]) < 1e-9 && Math.abs(back.y - point[1]) < 1e-9); }
});
