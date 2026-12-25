// The village on Home in 3D. The houses, the land and their light were made in Blender (scripts/models/) and stand ready in public/village/.
// Here they are only shown and moved, so a cheap phone has almost nothing to work out: no lamps, no shadows to calculate.
// Only loaded when the phone can do it (src/client/village.ts). Limits: SPEC section 18.
import {
  BufferAttribute, BufferGeometry, CircleGeometry, ColorManagement, Group, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter,
  LinearSRGBColorSpace, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector3, WebGLRenderer, type Material,
} from 'three';
import { staysAway, CAST, drawnAs, here, planted, pond, spool } from './cast.ts';
import { read, type Parts } from './glb.ts';
import { flight as flightOf, REST, stepKite, stepTail, stringBend, stringOf, tailWind, type Kite } from './kite.ts';
import { LIT_F, LIT_V, SUN, SUNLIGHT } from './light.ts';
import { move, type Body } from './moves.ts';
import { flowers, LOW, momentAt, near, petals, STAR, type Party } from './party.ts';
import { arrive, project, VIEWS, type MapPlace, type Point, type Shape } from './view.ts';

ColorManagement.enabled = false; // our colours are colours of the screen already (glb.ts), so nothing is changed on the way

export interface Village {
  /** Triangles that are drawn now. */ triangles: number;
  draw(now: number): void;
  /** Size of the picture on the page (px), and how many dots of the screen to use for each. */ resize(w: number, h: number, dots: number): void;
  /** The finger holds the kite and has moved it so far from its place (px). */ pull(x: number, y: number): void;
  letGo(): void;
  /** Where the kite is now, measured from its place (px), and how it leans (degrees, plus is to the right). */ kiteAt(): { x: number; y: number; turn: number };
  /** The mouse is here (-1 to 1): the camera moves a hand's width, so the village looks deep. */ look(x: number, y: number): void;
  flyTo(place: MapPlace): Promise<void>;
  /** The camera is back at its place at once. */ home(): void;
  /** Something nice happens when the child taps the picture at this spot (px). */ poke(x: number, y: number): void;
  /** Places the child has not reached yet: a cloud lies over them. */ far(places: readonly MapPlace[]): void;
  stop(): void;
}
export interface Wish { shape: Shape; /** A computer: fuller trees and grass. */ rich: boolean; /** Name of the child's animal, or null for a new child. */ animal: string | null; /** How far the child has come, 0 to 1: the kite flies a little higher. */ up?: number; /** Address of public/village/ */ from: string; /** Without kite and child: for the still pictures (scripts/stills.ts). */ bare?: boolean; /** Another camera, for the pictures of the places. */ camera?: { fov: number; eye: Point; look: Point }; /** The celebration at the end of a stage. */ party?: Party }

const HAZE = '.80, .91, .95';
const FOG = `uniform float haze; varying float deep; vec3 far(vec3 c) { return mix(c, vec3(${HAZE}), clamp((deep - 46.) * .0125, 0., .55) * haze); }`;
/** One program for everything solid. MAP: colours from a picture. Else: colours in the points. MANY: many copies, moved by the wind. */
const SOLID_V = `
varying float deep; uniform float time;
#ifdef MAP
varying vec2 at;
#else
attribute vec4 color; varying vec3 tint;
#endif
#ifdef MANY
attribute vec4 spot; attribute vec2 way;
#endif
void main() {
  vec3 p = position;
#ifdef MAP
  at = uv;
#else
  tint = color.rgb;
#endif
#ifdef BIRD
  p.y += color.a * sin(time * 9. + way.y * 6.) * .5;
#endif
#ifdef MANY
  float s = sin(way.x), c = cos(way.x);
  p = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) * spot.w + spot.xyz;
#ifndef BIRD
  float f = spot.x * .34 + spot.z * .21, w = color.a * spot.w;
  p.x += w * (sin(time * 1.15 - f) * .15 + .06 + sin(time * 3.1 - f * 2. + position.y * 2.) * .035);
  p.z += w * cos(time * .9 - f) * .06;
#endif
#endif
  vec4 v = modelViewMatrix * vec4(p, 1.); deep = -v.z; gl_Position = projectionMatrix * v;
}`;
const SOLID_F = `${FOG}
#ifdef MAP
uniform sampler2D map; varying vec2 at;
#else
varying vec3 tint;
#endif
void main() {
#ifdef MAP
  vec3 c = texture2D(map, at).rgb;
#else
  vec3 c = tint;
#endif
  gl_FragColor = vec4(far(c), 1.);
}`;
const WATER_V = 'varying vec3 at; varying float deep; void main() { at = position; vec4 v = modelViewMatrix * vec4(position, 1.); deep = -v.z; gl_Position = projectionMatrix * v; }';
const WATER_F = `${FOG} varying vec3 at; uniform float time; uniform vec4 pond;
void main() {
  vec2 p = at.xz; float a = sin(p.x * 2.3 + time * .8 + sin(p.y * 3.1 - time * .5) * .8), b = sin(p.y * 7.5 - time * 1.3 + p.x * 1.2 + a * .7);
  float edge = length((p - pond.xy) / pond.zw), wave = a * .5 + b * .5;
  vec3 c = mix(vec3(.22, .62, .74), vec3(.52, .83, .92), .45 + .3 * wave + .25 * (pond.y - p.y) / pond.w);
  c += smoothstep(.93, 1., sin(p.x * 11. + a * 2.) * sin(p.y * 17. - time * 2.) * .5 + .5 + wave * .06) * .5;
  c = mix(c, vec3(1.), smoothstep(.90, .955, edge + wave * .012) * .45);
  gl_FragColor = vec4(far(c), .84);
}`;
const SKY_V = 'varying vec2 at; void main() { at = position.xy; gl_Position = vec4(position.xy, .99999, 1.); }';
/** The same colours as .hero in home.css, so nothing jumps when 3D comes. */
const SKY_F = `varying vec2 at; uniform float low;
void main() { float t = clamp((1. - at.y) / low, 0., 1.); vec3 c = mix(vec3(.553, .808, .945), vec3(.773, .914, .969), smoothstep(0., .6, t)); c = mix(c, vec3(.965, .965, .902), smoothstep(.55, 1., t)); gl_FragColor = vec4(c, 1.); }`;
const SHADE_F = 'varying vec2 at; void main() { float d = length(at); gl_FragColor = vec4(.05, .17, .16, .34 * (1. - smoothstep(.25, 1., d))); }';
const SHADE_V = 'varying vec2 at; void main() { at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

const TURN = Math.PI / 180, smooth = (t: number) => t * t * (3 - 2 * t);

async function get(address: string): Promise<Parts> {
  const r = await fetch(address); if (!r.ok) throw new Error(`${r.status}`); return read(await r.arrayBuffer());
}
async function picture(address: string): Promise<Texture> {
  const i = new Image(); i.src = address; await i.decode();
  const t = new Texture(i); t.flipY = false; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

export async function load(canvas: HTMLCanvasElement, { shape, rich, animal, up = 0.5, from, bare = false, camera, party }: Wish): Promise<Village> {
  const [still, things, more, figure, land, walls, star] = await Promise.all([
    get(`${from}${shape}.glb`), get(`${from}things.glb`), rich ? get(`${from}more.glb`) : null, animal ? get(`${from}animal-${animal}.glb`) : null,
    picture(`${from}ground-${shape}.webp`), picture(`${from}town-${shape}.webp`), party?.star ? get(`${party.models}${party.star}.glb`) : null,
  ]);
  let paper: WebGLRenderer; try { paper = new WebGLRenderer({ canvas, antialias: true, alpha: false }); } catch { throw Object.assign(new Error('This phone cannot draw in 3D'), { name: 'No3D' }); }
  paper.outputColorSpace = LinearSRGBColorSpace; land.anisotropy = walls.anisotropy = Math.min(4, paper.capabilities.getMaxAnisotropy());

  const view = VIEWS[shape], cast = CAST[shape], { spots, grow } = view, water = pond(shape), scene = new Scene(), eye = new PerspectiveCamera((camera ?? view).fov, 1, 1, 200), stuff: { dispose(): void }[] = [land, walls];
  const time = { value: 0 }, haze = { value: 1 };
  const solid = (defines: Record<string, number>, map?: Texture) => new ShaderMaterial({ defines, uniforms: { time, haze, ...(map && { map: { value: map } }) }, vertexShader: SOLID_V, fragmentShader: SOLID_F });
  const one = solid({}), many = solid({ MANY: 1 }), wings = solid({ MANY: 1, BIRD: 1 }); wings.side = 2;
  const add = (shapeOf: BufferGeometry, m: Material, into: Group | Scene = scene) => { const o = new Mesh(shapeOf, m); o.frustumCulled = false; into.add(o); stuff.push(shapeOf, m); return o; };
  const thing = (name: string, into?: Group) => add(things.meshes[name]!, one, into);
  /** Many copies of one thing: x, y, z, size, turn (radians) and a number of its own for each. */
  const crowd = (g: BufferGeometry, n: number, m = many) => {
    const q = new InstancedBufferGeometry(); q.index = g.index; for (const k of ['position', 'color']) q.setAttribute(k, g.getAttribute(k));
    const spot = new InstancedBufferAttribute(new Float32Array(n * 4), 4), way = new InstancedBufferAttribute(new Float32Array(n * 2), 2); q.setAttribute('spot', spot); q.setAttribute('way', way); q.instanceCount = n;
    const mesh = add(q, m), put = (i: number, x: number, y: number, z: number, size: number, turn = 0, own = i) => { spot.setXYZW(i, x, y, z, size); way.setXY(i, turn, own); spot.needsUpdate = way.needsUpdate = true; };
    return { mesh, put };
  };

  // ---- What never moves
  const sky = new ShaderMaterial({ uniforms: { low: { value: shape === 'tall' ? 0.62 : 0.74 } }, vertexShader: SKY_V, fragmentShader: SKY_F, depthWrite: false, depthTest: false }); add(new PlaneGeometry(2, 2), sky).renderOrder = -9;
  add(still.meshes.ground!, solid({ MAP: 1 }, land)); add(still.meshes.town!, solid({ MAP: 1 }, walls));
  add(still.meshes.water!, new ShaderMaterial({ uniforms: { time, haze, pond: { value: [water.x, water.z, water.rx, water.rz] } }, vertexShader: WATER_V, fragmentShader: WATER_F, transparent: true, depthWrite: false })).renderOrder = 1;
  const none = party ? staysAway(shape, rich, !!star) : new Set<string>();
  for (const [name, a] of Object.entries(still.places)) {
    if (none.has(name)) continue;
    const drawn = planted(shape, name, a, rich), c = crowd((more?.meshes[name] ?? things.meshes[drawnAs(shape, name, rich)])!, drawn.length);
    drawn.forEach((i, k) => c.put(k, a[i * 5]!, a[i * 5 + 1]!, a[i * 5 + 2]!, a[i * 5 + 4]!, a[i * 5 + 3]! * 2 * Math.PI));
  }

  // ---- Soft shadows under what moves
  const shade = new ShaderMaterial({ vertexShader: SHADE_V, fragmentShader: SHADE_F, transparent: true, depthWrite: false }), disc = new CircleGeometry(1, 18).rotateX(-Math.PI / 2);
  const under = (wide: number, deep: number, into: Group | Scene, x = 0, z = 0) => { const s = add(disc, shade, into); s.scale.set(wide, 1, deep); s.position.set(x + wide * 0.22, 0.03, z - deep * 0.2); s.renderOrder = 2; return s; };
  const stand = (at: Point, turn = 0, size = 1) => { const g = new Group(); g.position.set(...at); g.rotation.y = turn * TURN; g.scale.setScalar(size); scene.add(g); return g; };

  // ---- The bus: it waits at its stand, drives off to the right, and comes back from the left
  const bus = stand(cast.bus.at, 0, cast.bus.size), body = thing('busbody', bus), wheels = [[-1.42, 1], [1.32, 1], [-1.42, -1], [1.32, -1]].map(([x, s]) => { const w = thing('wheel', bus); w.position.set(x!, 0.42, s! * 0.8); if (s! < 0) w.rotation.y = Math.PI; return w; });
  under(2.9, 1.5, bus);
  let away = -14, gone = 0; const far = shape === 'tall' ? 13 : 36, trip = shape === 'tall' ? 7 : 11; // seconds until the first trip, how far, how long
  const drive = (t: number, dt: number) => {
    away += dt; if (away > trip + 32) away = 0; const q = Math.min(Math.max(away / trip, 0), 1), half = q < 0.5 ? smooth(q * 2) ** 1.5 : 0;
    const x = q < 0.5 ? half * far : -far * (1 - q * 2 + 1) ** 2.2, moved = x - gone; gone = x; bus.position.x = cast.bus.at[0] + x;
    if (Math.abs(moved) < 3) wheels.forEach((w, i) => { w.rotation.z -= (i < 2 ? 1 : -1) * moved / (0.4 * cast.bus.size); });
    const hum = q > 0 && q < 1; body.position.y = hum ? Math.sin(t * 21) * 0.012 : 0; body.rotation.z = hum ? Math.min(Math.max(moved * 0.25, 0), 0.02) : 0;
  };

  // ---- Animals and people of the village
  const cow = stand(cast.buffalo.at, cast.buffalo.turn, cast.buffalo.size); thing('buffalo', cow); const nod = thing('buffalohead', cow); let looks = 0;
  const ducks = here(cast.ducks, rich).map(({ at: [start], size }) => { const g = stand([0, 0, 0], 0, size); thing('duck', g); return { g, start, dive: 0 }; });
  const hens = here(cast.hens, rich).map(({ at, turn, size }, i) => { const g = stand(at, turn, size); under(0.3, 0.22, g); return { h: thing('hen', g), i }; });
  const people = here(cast.people, rich).map(({ who, at, turn, size }, i) => { const g = stand(at, turn, size); under(0.34, 0.28, g); return { p: thing(who, g), i }; });
  const flock = crowd(things.meshes.bird!, cast.birds, wings); let flight = 40;

  // ---- Clouds: white ones that drift, and one over each place that is still to come
  const white = here(cast.clouds, rich), clouds = crowd(things.meshes.cloud!, white.length + 4), over: MapPlace[] = ['school', 'lake', 'home', 'bus']; let covered: readonly MapPlace[] = [];
  const cover = over.map(() => 0);

  // ---- The child's animal with the spool, the string and the kite
  const known = !!animal, who = known ? 'known' : 'fresh', { place: [px, py, pz], metre, span, piece, room: first } = flightOf(shape, who, up, 1), hold = spool(shape, known); let room = first;
  const child = stand(spots.child, 0, hold.child); under(animal ? 0.75 : 0.4, animal ? 0.5 : 0.25, child); if (figure) for (const g of Object.values(figure.meshes)) add(g, one, child);
  const reel = thing('spool', child); reel.position.set(...hold.at); reel.scale.setScalar(hold.size); let hop = 0;
  const paperKite = new Group(); scene.add(paperKite); paperKite.scale.setScalar(span); const sail = thing('kite', paperKite); sail.material = Object.assign(one.clone(), { side: 2 }); (sail.material as ShaderMaterial).uniforms = { time, haze: { value: 0 } }; stuff.push(sail.material);
  const line = (points: number, colour: string) => {
    const g = new BufferGeometry(), p = new BufferAttribute(new Float32Array(points * 6), 3), index: number[] = [];
    for (let i = 0; i < points - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', p); g.setIndex(index);
    const mesh = add(g, new ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `void main() { gl_FragColor = vec4(${colour}, 1.); }`, side: 2 }));
    const lay = (at: { x: number; y: number; z: number }[], thick: number) => {
      at.forEach((q, i) => { const a = at[Math.max(0, i - 1)]!, b = at[Math.min(points - 1, i + 1)]!, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * thick, ny = (dx / d) * thick; p.setXYZ(i * 2, q.x + nx, q.y + ny, q.z); p.setXYZ(i * 2 + 1, q.x - nx, q.y - ny, q.z); });
      p.needsUpdate = true;
    };
    return { mesh, lay };
  };
  const string = line(26, '.078, .153, .29'), cord = line(9, '.078, .153, .29'), bows = [2, 3, 5, 6, 8, 4].map((_, i) => add(things.meshes[i % 2 ? 'bow2' : 'bow1']!, sail.material));
  const start = party?.from ? LOW.place : LOW.near; let kite: Kite = { ...REST, y: party ? start : 0 }, hand: { x: number; y: number } | null = null, tail = Array.from({ length: 8 }, (_, i) => ({ x: 0, y: -span * 0.62 - piece * (i + 1) }));

  // ---- The celebration at the end of a stage (party.ts): flowers rain, and the thing of Stages 4 to 8 stands beside the animal
  let trick = (_t: number, _since: number) => {};
  if (party) { const f = flowers(shape, spots.child, petals(rich, !!star), time); add(f.shape, f.colour); }
  if (star) {
    const { at, turn, size } = STAR[shape], g = stand(at, turn, size), all = new Group(), parts: Body = {}, lit = new ShaderMaterial({ uniforms: { sun: { value: SUN }, sunlight: { value: SUNLIGHT } }, vertexShader: LIT_V, fragmentShader: LIT_F, side: 2 }); g.add(all); under(1.1, 0.75, g);
    for (const [part, shapeOf] of Object.entries(star.meshes)) { parts[part] = add(shapeOf, lit, all); parts[part].position.set(...star.at[part]!); }
    trick = (t, since) => { all.position.set(0, 0, 0); all.rotation.set(0, Math.sin(t * 0.7) * 0.25, 0); move(party!.star!, parts, t, since, all); if (parts.top) { parts.top.rotation.y = -t * 9; all.rotation.set(Math.cos(t * 1.7) * 0.07, 0, Math.sin(t * 1.7) * 0.07); } };
  }

  for (const [name, list] of Object.entries({ bus: [bus], hens: hens.map((x) => x.h.parent!), people: people.map((x) => x.p.parent!), ducks: ducks.map((x) => x.g) })) if (none.has(name)) for (const o of list) o.visible = false;

  if (bare) for (const o of [child, paperKite, ...bows, string.mesh, cord.mesh]) o.visible = false;

  // ---- The camera
  const eyeAt = new Vector3(...(camera ?? view).eye), lookAt = new Vector3(...(camera ?? view).look), nowEye = eyeAt.clone(), nowLook = lookAt.clone(), goEye = new Vector3(), goLook = new Vector3();
  let mouse = { x: 0, y: 0 }, lean = { x: 0, y: 0 }, fly = 0, flying = false, there: (() => void) | undefined, w = 1, h = 1, last = 0, seconds = 0;
  const FLIGHT = 0.7, begin = party && (party.from ? arrive(shape, party.from) : near(shape, innerHeight > innerWidth)), beginEye = new Vector3(...(begin?.eye ?? [0, 0, 0])), beginLook = new Vector3(...(begin?.look ?? [0, 0, 0]));

  const village: Village = {
    triangles: 0,
    draw(now) {
      const dt = last ? Math.min((now - last) / 1000, 0.12) : 0; last = now; seconds += dt; const t = (time.value = seconds), feast = party && momentAt(t, room.side, start); if (feast) { hand = feast.hand; trick(t, feast.show); }
      drive(t, dt);
      looks = Math.max(0, looks - dt); nod.position.set(0.86, 1.2, 0); nod.rotation.set(0, Math.sin(t * 0.4) * 0.25, looks ? 0.35 * Math.sin(Math.min(1, looks) * Math.PI * 0.5) : -0.18 + Math.sin(t * 0.8) * 0.12);
      for (const { g, start, dive } of ducks) {
        const a = start + t * 0.16, x = Math.cos(a) * water.rx * 0.6, z = Math.sin(a) * water.rz * 0.52;
        g.position.set(water.x + x, -0.16 + Math.sin(t * 2.2 + start) * 0.02, water.z + z); g.rotation.set(0, Math.atan2(-Math.cos(a) * water.rz * 0.52, -Math.sin(a) * water.rx * 0.6), dive ? -Math.sin(Math.min(1, dive / 1.6) * Math.PI) * 1.25 : 0);
      }
      for (const d of ducks) d.dive = Math.max(0, d.dive - dt);
      for (const { h: hen, i } of hens) { const q = (t * 0.7 + i * 1.7) % 4; hen.rotation.z = q < 1.4 ? -Math.abs(Math.sin(q * 6.7)) * 0.7 : 0; hen.rotation.y = Math.sin(t * 0.3 + i) * 0.5; }
      for (const { p, i } of people) { p.rotation.z = Math.sin(t * 2.4 + i * 1.9) * 0.05; p.rotation.y = Math.sin(t * 0.7 + i) * 0.12; }
      // Birds: a loose row that crosses the sky every now and then
      flight += dt; const f = (flight % 46) / 15, side = shape === 'tall' ? 16 : 34;
      for (let i = 0; i < cast.birds; i++) { const lag = Math.abs(i - 2) * 1.1; flock.put(i, -side + f * side * 2 - lag * 1.2, (shape === 'tall' ? 12.4 : 11) + f * 3 + Math.sin(t * 0.9 + i) * 0.35 + (i % 2) * 0.6, -16 + (i - 2) * 0.9, 1.25, 0.25, i); }
      flock.mesh.visible = f < 1.15 && !none.has('birds');
      white.forEach(({ at: [x, y, z], size }, i) => { const reach = Math.abs(z) * 0.5 + (shape === 'tall' ? 12 : 44); clouds.put(i, ((x + reach + t * 0.16 * (1 + i * 0.2)) % (reach * 2)) - reach, y, z, size); });
      over.forEach((p, i) => { cover[i] += ((covered.includes(p) || (p === party?.opens && !feast!.open) ? 1 : 0) - cover[i]!) * Math.min(1, dt * 3 || 1); const [x, , z] = spots[p], g = grow[p]; clouds.put(white.length + i, x + Math.sin(t * 0.35 + i * 2) * 0.25, 2.7 * g + Math.sin(t * 0.5 + i) * 0.12, z - 1.2 * g, cover[i]! * 1.36 * g + 0.0001); });

      kite = stepKite(kite, dt, t, hand, room); const big = span * (feast?.kite ?? 1), shown = big > 0; if (feast) for (const o of [paperKite, ...bows, string.mesh, cord.mesh]) o.visible = shown; paperKite.scale.setScalar(big || 1); const roll = kite.roll + (feast?.spin ?? 0); const kx = px + kite.x, ky = py + kite.y;
      paperKite.position.set(kx, ky, pz); paperKite.rotation.set(-0.12 + kite.vy * 0.02, kite.vx * 0.035 + Math.sin(t * 0.9) * 0.1, roll);
      const sin = Math.sin(roll), cos = Math.cos(roll), low = { x: kite.x + sin * big * 0.62, y: kite.y - cos * big * 0.62 };
      tail = stepTail(tail, low, piece * (big / span), dt || 0.12, t, tailWind(kite.x, room), room); cord.lay([low, ...tail].map((p) => ({ x: px + p.x, y: py + p.y, z: pz })), 1.1 / (metre * h));
      bows.forEach((b, i) => { const p = tail[i + 1]!, q = tail[i + 2] ?? p, o = tail[i]!; b.position.set(px + p.x, py + p.y, pz + 0.05); b.rotation.set(0, Math.sin(t * 2 + i) * 0.5, Math.atan2(q.x - o.x, -(q.y - o.y))); b.scale.setScalar(big * 0.13 * (i % 2 ? 0.85 : 1)); });
      hop = Math.max(0, hop - dt); const held = hand ? 1 : 0, jump = feast?.hop || (hop ? Math.abs(Math.sin(hop * 9)) * 0.45 * hop : 0);
      child.position.y = jump; child.rotation.set(0, Math.sin(t * 0.8) * 0.06 + kite.x * 0.05, Math.sin(t * 1.6) * 0.02 - kite.x * 0.012 * (1 + held)); reel.rotation.x -= dt * (kite.vy * 1.4 + (hand ? 2 : 0));
      const [hx, hy, hz] = hold.string;
      string.lay(stringOf([hx, hy + jump, hz], [kx + sin * big * 0.4, ky - cos * big * 0.4, pz - 0.25], stringBend(kite.x, t)).map(([x, y, z]) => ({ x, y, z })), 1.0 / (metre * h));

      lean.x += (mouse.x - lean.x) * Math.min(1, dt * 3); lean.y += (mouse.y - lean.y) * Math.min(1, dt * 3);
      nowEye.copy(eyeAt); nowEye.x += lean.x * 0.55; nowEye.y -= lean.y * 0.3; nowLook.copy(lookAt);
      if (feast && feast.back < 1) { nowEye.lerpVectors(beginEye, nowEye, feast.back); nowLook.lerpVectors(beginLook, nowLook, feast.back); }
      if (flying) { fly = Math.min(1, fly + dt / FLIGHT); const q = smooth(fly); nowEye.lerp(goEye, q); nowLook.lerp(goLook, q); }
      eye.position.copy(nowEye); eye.lookAt(nowLook); paper.render(scene, eye); village.triangles = paper.info.render.triangles;
      if (flying && fly >= 1) { there?.(); there = undefined; }
    },
    resize(width, height, dots) {
      w = width; h = height; paper.setPixelRatio(dots); paper.setSize(w, h, false); eye.aspect = w / h; eye.updateProjectionMatrix();
      room = flightOf(shape, who, up, w / h).room;
    },
    pull(x, y) { hand = { x: x / (metre * h), y: -y / (metre * h) }; },
    letGo() { hand = null; },
    kiteAt: () => ({ x: kite.x * metre * h, y: -kite.y * metre * h, turn: -kite.roll / TURN }),
    look(x, y) { mouse = { x, y }; },
    flyTo(p) {
      const to = arrive(shape, p); goEye.set(...to.eye); goLook.set(...to.look);
      fly = 0; flying = true; return new Promise((done) => { there = done; });
    },
    home() { flying = false; fly = 0; there = undefined; },
    poke(px, py) {
      const x = px / h - w / h / 2, y = py / h, near = (at: Point, r: number) => { const p = project(shape, at); return Math.hypot(p.x - x, p.y - y) < r; };
      if (near([bus.position.x, 0.9, cast.bus.at[2]], 0.1) && (away < 0 || away > trip)) away = 0;
      if (near([cast.buffalo.at[0], 0.6, cast.buffalo.at[2]], 0.06)) looks = 1.6;
      for (const d of ducks) if (near(d.g.position.toArray() as unknown as Point, 0.05) && !d.dive) d.dive = 1.6;
      if (near([spots.child[0], 1.4, spots.child[2]], 0.09)) hop = 1;
      if (y < 0.55 && flight % 46 > 17) flight = 0;
    },
    far(places) { covered = places; },
    stop() { for (const s of stuff) s.dispose(); paper.dispose(); paper.forceContextLoss(); },
  };
  return village;
}
