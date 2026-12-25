// The models on the lesson cards: small enough for a cheap phone, whole, and never an answer before the question.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { ANIMALS } from '../../src/client/animals.ts';
import { read } from '../../src/three/glb.ts';
import { MODELS, ON_CARDS, SCENE_MODELS } from '../../src/three/models.ts';
import { LESSON_LIST } from '../../src/lessons/children/index.ts';
import { SCENES } from '../../src/lessons/scenes.ts';

const DIR = 'public/models/', names = Object.keys(MODELS);
const file = (n: string) => { const b = readFileSync(`${DIR}${n}.glb`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer; };
const header = (n: string) => { const b = readFileSync(`${DIR}${n}.glb`); return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))) as { extensionsRequired?: string[]; images?: unknown[]; textures?: unknown[] }; };

test('every model has its file, and there is no file without a use', () => {
  for (const n of names) assert.ok(existsSync(`${DIR}${n}.glb`), `${n}.glb is missing`);
  assert.deepEqual(readdirSync(DIR).map((f) => f.replace('.glb', '')).sort(), [...names].sort());
  for (const a of ANIMALS) assert.ok(MODELS[a], `the child's own animal ${a} stands in the picture of the shadow`);
});
test('a model is light: under 8,000 triangles and 200 KB', () => {
  for (const n of names) {
    const all = Object.values(read(file(n)).meshes).reduce((s, g) => s + g.index!.count / 3, 0);
    assert.ok(all < 8000, `${n} has ${all} triangles`); assert.ok(statSync(`${DIR}${n}.glb`).size < 200_000, n);
  }
});
test('nothing in a file needs a program or a picture from outside', () => {
  for (const n of names) { const g = header(n); assert.deepEqual((g.extensionsRequired ?? []).filter((e) => e !== 'KHR_mesh_quantization'), [], n); assert.ok(!g.images?.length && !g.textures?.length, n); }
});
test('every point knows which way it looks, so that the light can move over it, and a part knows where it turns', () => {
  for (const n of names) for (const [part, g] of Object.entries(read(file(n)).meshes)) {
    const q = g.getAttribute('normal'); assert.ok(q, `${n} ${part}`); assert.equal(q.count, g.getAttribute('position').count);
    for (let i = 0; i < q.count; i += 7) { const l = Math.hypot(q.getX(i), q.getY(i), q.getZ(i)); assert.ok(Math.abs(l - 1) < 0.03, `${n} ${part}: ${l}`); }
  }
  const { at } = read(file('galudiyu')); assert.ok(at.head![1] > 0.9 && at.tail![2] < -0.3, JSON.stringify(at)); assert.deepEqual(at.body, [0, 0, 0]);
});
test('what stands, stands on the ground', () => {
  for (const n of names.filter((x) => !MODELS[x]!.flies && !['bowl', 'shadow'].includes(x))) {
    const { meshes, at } = read(file(n)); let low = 9;
    for (const [part, g] of Object.entries(meshes)) { g.computeBoundingBox(); if (part !== 'flame') low = Math.min(low, g.boundingBox!.min.y + at[part]![1]); }
    assert.ok(Math.abs(low) < 0.07, `${n} stands at ${low.toFixed(2)}`);
  }
});
test('every model on a card belongs to a picture of that card', () => {
  const pics = LESSON_LIST.flatMap((l) => l.cards.flatMap((c) => (c.type === 'meet' ? [c.word] : c.type === 'english' ? [c.pic] : [])));
  for (const n of ON_CARDS) { assert.ok(MODELS[n], n); assert.ok(pics.includes(n), `${n} stands on no card`); }
  const scenes = LESSON_LIST.flatMap((l) => l.cards.flatMap((c) => ((c.type === 'tell' || c.type === 'act') && c.scene ? [c.scene] : [])));
  for (const [scene, { model, piece, box: [x, y, w, h] }] of Object.entries(SCENE_MODELS)) {
    assert.ok(MODELS[model], model); assert.ok(scenes.includes(scene), `${scene} is on no card`); assert.ok(x >= 0 && y >= 0 && x + w <= 320 && y + h <= 200, scene);
    if (piece) assert.equal(SCENES[scene]!.on.filter(([p]) => p === piece).length, 1, `${scene} has no ${piece}`);
  }
});
test('no model shows the answer before the child has guessed', () => {
  const answers: Record<string, string> = { sinking: 'sci.1.4', shadowTwo: 'sci.2.4', bridgeTwo: 'sci.5.2' }; // the question that has to come first
  for (const [scene, question] of Object.entries(answers)) {
    const l = LESSON_LIST.find((x) => x.cards.some((c) => 'scene' in c && c.scene === scene))!, at = l.cards.findIndex((c) => 'scene' in c && c.scene === scene), asked = l.cards.findIndex((c) => c.type === 'pick' && c.ask === question);
    assert.ok(asked >= 0 && asked < at, `${scene} is card ${at + 1}, ${question} is card ${asked + 1}`);
  }
});
