// The 3D files of the village: small enough for a cheap phone, and nothing in them that the page may not use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { ANIMALS } from '../../src/client/animals.ts';
import { arrive, MAP_PLACES, project, roofs, VIEWS } from '../../src/three/view.ts';
import { staysAway, CAST, drawnAs, here, planted } from '../../src/three/cast.ts';
import { petals } from '../../src/three/party.ts';
import { STARS } from '../../src/lib/stars.ts';
import { read } from '../../src/three/glb.ts';
import type { Shape } from '../../src/three/view.ts';

const DIR = 'public/village/';
interface Gltf {
  extensionsRequired?: string[]; images?: unknown[]; textures?: unknown[];
  nodes: { name: string; mesh?: number }[];
  meshes: { name: string; primitives: { mode?: number; indices?: number; attributes: { POSITION: number } }[] }[];
  accessors: { count: number }[];
}
const file = (f: string, dir = DIR) => { const b = readFileSync(dir + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer; };
function header(file: string): Gltf {
  const b = readFileSync(DIR + file);
  assert.equal(b.toString('ascii', 0, 4), 'glTF', `${file} is no 3D file`);
  assert.equal(b.readUInt32LE(8), b.length, `${file} is cut off`);
  return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))) as Gltf;
}
/** Triangles of each mesh by its name, and how many times each plant stands in the village ("at.neem"). */
function parts(file: string): { triangles: Record<string, number>; places: Record<string, number> } {
  const g = header(file), triangles: Record<string, number> = {}, places: Record<string, number> = {};
  for (const m of g.meshes) for (const p of m.primitives) {
    if (p.mode === 0) places[m.name.replace('at.', '')] = g.accessors[p.attributes.POSITION]!.count;
    else triangles[m.name] = (triangles[m.name] ?? 0) + g.accessors[p.indices!]!.count / 3;
  }
  return { triangles, places };
}
const animals = ANIMALS.map((a) => `animal-${a}.glb`);
const files = ['tall.glb', 'wide.glb', 'things.glb', 'more.glb', ...animals];

test('all 3D files are there, also one for each animal a child can choose', () => {
  for (const f of files) assert.ok(existsSync(DIR + f), `${f} is missing`);
  assert.equal(animals.length, 8);
});

test('no 3D file is over 1 MB, and no picture of the village over 500 KB', () => {
  for (const f of readdirSync(DIR)) assert.ok(statSync(DIR + f).size <= (/\.webp$/.test(f) ? 500_000 : 1_000_000), `${f} is ${statSync(DIR + f).size} bytes`);
});

test('the files need no program from outside: no packed data, no pictures inside', () => {
  for (const f of files) {
    const g = header(f);
    assert.deepEqual((g.extensionsRequired ?? []).filter((e) => e !== 'KHR_mesh_quantization'), [], f);
    assert.ok(!g.images?.length && !g.textures?.length, `${f} has a picture inside`);
  }
});

test('every plant that stands in the village has a model', () => {
  const have = parts('things.glb').triangles, more = parts('more.glb').triangles;
  for (const s of ['tall.glb', 'wide.glb']) for (const k of Object.keys(parts(s).places)) assert.ok(have[k], `${k} in ${s} has no model`);
  for (const k of Object.keys(more)) assert.ok(have[k], `${k} is only in more.glb`);
});

/** Everything the camera could draw at once: a cloud over each of the four places too, and the heaviest animal. */
function all(shape: Shape, computer: boolean): number {
  const scene = { ...parts(`${shape}.glb`), spots: read(file(`${shape}.glb`)).places }, cast = CAST[shape], t = { ...parts('things.glb').triangles, ...(computer ? parts('more.glb').triangles : {}) };
  let n = Object.values(scene.triangles).reduce((a, b) => a + b, 0);
  for (const k of Object.keys(scene.places)) n += t[drawnAs(shape, k, computer)]! * planted(shape, k, scene.spots[k]!, computer).length;
  n += t.busbody! + 4 * t.wheel! + t.buffalo! + t.buffalohead! + here(cast.ducks, computer).length * t.duck! + here(cast.hens, computer).length * t.hen! + cast.birds * t.bird!;
  n += (here(cast.clouds, computer).length + 4) * t.cloud! + t.kite! + 3 * t.bow1! + 3 * t.bow2! + t.spool!;
  for (const p of here(cast.people, computer)) n += t[p.who]!;
  return n + Math.max(...animals.map((a) => Object.values(parts(a).triangles).reduce((x, y) => x + y, 0)));
}

test('a phone or tablet never draws more than 25,000 triangles', () => {
  for (const s of ['tall', 'wide'] as const) assert.ok(all(s, false) < 24_500, `${s}: ${all(s, false)}`);
});

test('the celebration of every stage stays under it too, on phones and tablets, with everything it ever shows', () => {
  const sum = (f: string) => Object.values(read(file(f, 'public/models/')).meshes).reduce((n, g) => n + g.index!.count / 3, 0), t = parts('things.glb').triangles, SHADOW = 18;
  for (const s of ['tall', 'wide'] as const) for (const stage of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const star = STARS[stage]?.model, gone = staysAway(s, false, !!star), cast = CAST[s], scene = read(file(`${s}.glb`)).places;
    const shadows = SHADOW * (3 + here(cast.hens, false).length + here(cast.people, false).length), strings = 25 * 2 + 8 * 2 + 2;
    let n = all(s, false) + shadows + strings + petals(false, !!star) * 10 + (star ? sum(`${star}.glb`) : 0);
    for (const k of gone) n -= k === 'bus' ? t.busbody! + 4 * t.wheel! + SHADOW : k === 'birds' ? cast.birds * t.bird! : k === 'ducks' ? here(cast.ducks, false).length * t.duck! : k === 'hens' ? here(cast.hens, false).length * (t.hen! + SHADOW) : k === 'people' ? here(cast.people, false).reduce((a, p) => a + t[p.who]! + SHADOW, 0) : t[drawnAs(s, k, false)]! * planted(s, k, scene[k]!, false).length;
    assert.ok(n < 25_000, `${s}, stage ${stage}: ${n}`);
  }
});

test('the roofs in view.ts are the roofs of the models, so the kite really stays away from them', () => {
  for (const s of ['tall', 'wide'] as const) {
    const g = read(file(`${s}.glb`)).meshes.town!.getAttribute('position'), all = roofs(s), reach = all.map(() => ({ left: 9, right: -9, top: 9 })), wrong: string[] = [];
    for (let i = 0; i < g.count; i++) {
      const y = g.getY(i); if (y < 1.95) continue; // walls, posts and fences are lower
      const p = project(s, [g.getX(i), y, g.getZ(i)]), far = MAP_PLACES.map((id) => { const [x, , z] = VIEWS[s].spots[id]; return Math.hypot(g.getX(i) - x, g.getZ(i) - z + 3); }), n = far.indexOf(Math.min(...far)), r = all[n]!; // the house it belongs to
      if (!(p.x > r.left - 0.006 && p.x < r.right + 0.006 && p.y > r.top - 0.004)) wrong.push(`x ${p.x.toFixed(3)} y ${p.y.toFixed(3)} (metres ${g.getX(i).toFixed(1)}, ${y.toFixed(1)}, ${g.getZ(i).toFixed(1)})`);
      else reach[n] = { left: Math.min(reach[n]!.left, p.x), right: Math.max(reach[n]!.right, p.x), top: Math.min(reach[n]!.top, p.y) };
    }
    assert.deepEqual([...new Set(wrong)].slice(0, 8), [], `${s}: ${wrong.length} points of a roof are outside`);
    all.forEach((r, i) => assert.ok(Math.abs(reach[i]!.top - r.top) < 0.012, `${s} ${i}: the roof begins at ${reach[i]!.top.toFixed(3)}, view.ts says ${r.top.toFixed(3)}`));
  }
});

test('the trees at the end of the fields are round on a phone, because they are big there', () => {
  const t = parts('things.glb').triangles; assert.equal(drawnAs('tall', 'far', false), 'farround'); assert.equal(drawnAs('wide', 'far', false), 'far'); assert.equal(drawnAs('wide', 'far', true), 'far'); assert.equal(drawnAs('tall', 'neem', false), 'neem'); assert.ok(t.farround! > 2 * t.far!);
});

test('what a phone or tablet leaves out is spread over the whole field, so no side stays empty', () => {
  for (const s of ['tall', 'wide'] as const) for (const kind of ['far', 'wheat', 'crop', 'tuft']) {
    const a = read(file(`${s}.glb`)).places[kind]!, edge = s === 'tall' ? 0.62 : 0.98, x = (i: number) => project(s, [a[i * 5]!, a[i * 5 + 1]!, a[i * 5 + 2]!]).x, all = Array.from({ length: a.length / 5 }, (_, i) => i).filter((i) => Math.abs(x(i)) < edge), few = planted(s, kind, a, false);
    const right = (list: number[]) => list.filter((i) => x(i) > 0).length / list.length;
    assert.ok(Math.abs(right(few) - right(all)) < 0.17, `${s} ${kind}: ${right(few).toFixed(2)} of them stand on the right, it should be ${right(all).toFixed(2)}`);
  }
});

test('a computer never draws more than 150,000 triangles, and has more than a phone', () => {
  assert.ok(all('wide', true) < 145_000, String(all('wide', true)));
  assert.ok(all('wide', true) > 2 * all('wide', false));
});

test('the page can read every file: points in the right size, places for plants, colours for moving things', () => {
  const tall = read(file('tall.glb')), things = read(file('things.glb'));
  tall.meshes.town!.computeBoundingBox(); const { min, max } = tall.meshes.town!.boundingBox!;
  assert.ok(min.x < -6 && min.x > -12 && max.x > 6 && max.y > 3 && max.y < 6, JSON.stringify({ min, max }));
  assert.ok(tall.meshes.town!.getAttribute('uv') && things.meshes.kite!.getAttribute('color'));
  assert.equal(tall.places.neem!.length % 5, 0); assert.ok(tall.places.neem![4]! > 0.4 && tall.places.neem![4]! < 2, 'size of the first neem');
  things.meshes.kite!.computeBoundingBox(); assert.ok(Math.abs(things.meshes.kite!.boundingBox!.max.x - 0.5) < 0.01);
  assert.throws(() => read(file('tall.glb').slice(0, 5000)), /no whole 3D file/);
});

test('the flight to a place never ends in a tree, and nothing stands between the camera and the house', () => {
  const thick: Record<string, number> = { banyan: 2.4, neem: 1.7, asopalav: 1.0, palm: 1.5, banana: 1.4 }, bad: string[] = []; // metres from the middle of the plant to its leaves
  for (const shape of ['tall', 'wide'] as const) {
    const at = read(file(`${shape}.glb`)).places;
    for (const place of MAP_PLACES) {
      const { eye, look } = arrive(shape, place), way = [look[0] - eye[0], look[2] - eye[2]] as const, far = Math.hypot(...way);
      assert.ok(eye[1] > 2 && far > 5, `${shape} ${place}: the camera is too near`);
      for (const [kind, leaves] of Object.entries(thick)) for (let i = 0; i < (at[kind]?.length ?? 0); i += 5) {
        const [x, , z, size] = at[kind]!.slice(i, i + 5) as unknown as number[], dx = x! - eye[0], dz = z! - eye[2], ahead = (dx * way[0] + dz * way[1]) / far, aside = Math.abs(dx * way[1] - dz * way[0]) / far, r = leaves * size!;
        if (Math.hypot(dx, dz) < r + 0.3) bad.push(`${shape} ${place}: the camera stands in a ${kind}`);
        else if (ahead > 0 && ahead < 4.5 && aside < r + ahead * 0.35) bad.push(`${shape} ${place}: a ${kind} stands in front of the camera`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
test('the pictures on top of the pages are there and light: the field, and the places of all nine stages', () => {
  const size = (f: string) => statSync(DIR + f).size / 1000;
  assert.ok(size('land-phone.webp') < 26); assert.ok(size('land-wide.webp') < 80);
  for (const p of [...MAP_PLACES, 'lab', 'computer', 'workshop', 'robot', 'world']) { assert.ok(size(`place-${p}-phone.webp`) < 42, `${p} phone`); assert.ok(size(`place-${p}-wide.webp`) < 110, `${p} wide`); }
});
