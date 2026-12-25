// One 3D model on a lesson card: it stands on the card, turns under the finger and does its own small thing after a tap.
// The models were drawn in Blender (scripts/models/lesson.py). Here the sun shines on them, so the light stays where it is while they turn.
// Only loaded when the phone can do it (src/client/turn.ts). One canvas for all cards of a lesson.
import { BufferAttribute, BufferGeometry, CircleGeometry, ColorManagement, Color, EqualStencilFunc, Group, IncrementStencilOp, LinearSRGBColorSpace, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, WebGLRenderer, type Material, type Object3D } from 'three';
import { read, type Parts } from './glb.ts';
import { MODELS } from './models.ts';

ColorManagement.enabled = false; // our colours are colours of the screen already (glb.ts)

export interface Turning {
  /** Triangles that are drawn now. */ triangles: number;
  /** Brings this model onto the canvas. `own`: the child's animal, for the picture of the shadow. */ open(name: string, own?: string | null): Promise<void>;
  /** Loads a model of a later card, so it is there at once. */ fetch(name: string): void;
  draw(now: number): void;
  resize(w: number, h: number, dots: number): void;
  /** The finger has moved so far since the last time (px). */ turn(x: number, y: number): void;
  letGo(): void;
  tap(): void;
  /** How far the model is turned (degrees), or where the sun stands (-1 morning, 0 noon, 1 evening). For tests. */ at(): number;
  /** Nothing moves any more except a soft sway: the picture may rest. */ calm(): boolean;
  stop(): void;
}

const V = `
attribute vec4 color; varying vec4 tint; varying vec3 n, w;
void main() { tint = color; n = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
/** Sun, sky and grass light, a soft edge, and for shining things a little mirror of sky and sun. The same tone as the village (kit.py). */
const LIGHT = `
varying vec4 tint; varying vec3 n, w; uniform vec3 sun, sunlight;
vec3 tone(vec3 c) { c = max(c, 0.) * .92; c = clamp(c * (1. + c * .16) / (1. + c * .62), 0., 1.); return pow(c, vec3(.4545)); }
vec3 lit(out float edge) {
  vec3 N = normalize(gl_FrontFacing ? n : -n), E = normalize(cameraPosition - w), base = pow(tint.rgb, vec3(2.2)), R = reflect(-E, N);
  float day = clamp(sun.y * 4., .25, 1.), facing = max(dot(N, E), 0.); edge = 1. - facing;
  vec3 light = sunlight * max((dot(N, sun) + .22) / 1.22, 0.) + mix(vec3(.50, .52, .38), vec3(.80, .98, 1.22), N.y * .5 + .5) * day;
  vec3 mirror = mix(vec3(.34, .40, .26), vec3(.85, 1., 1.15), smoothstep(-.15, .4, R.y)) * day + sunlight * pow(max(dot(R, sun), 0.), 42.) * 1.6;
  float shine = tint.a, metal = smoothstep(.8, .88, shine);
  if (tint.a > .97) return base * 1.35 * (1. - .25 * edge);
  vec3 c = mix(base * light, base * mirror * 2.1 + base * light * .25, metal * .8);
  return mix(c, mirror, shine * (.07 + .5 * pow(edge, 4.)) * (1. - metal * .6));
}`;
const F = `${LIGHT} void main() { float e; vec3 c = lit(e); gl_FragColor = vec4(tone(c), 1.); }`;
/** Glass and water: one can look through, less at the edge. */
const CLEAR = `${LIGHT} uniform float thick; void main() { float e; vec3 c = lit(e); gl_FragColor = vec4(tone(c), clamp(thick + .75 * pow(e, 2.5), 0., .92)); }`;
/** A shadow: the same thing pressed flat onto the ground, away from the sun. It ends softly. */
const FLAT_V = 'varying vec2 at; uniform mat4 press; void main() { vec4 p = press * modelMatrix * vec4(position, 1.); at = p.xz; gl_Position = projectionMatrix * viewMatrix * p; }';
const FLAT_F = 'varying vec2 at; uniform float dark, reach; void main() { float d = length(at) / reach; if (d > 1.) discard; gl_FragColor = vec4(.05, .15, .20, dark * (1. - smoothstep(.55, 1., d))); }';
const DISC_V = 'varying vec2 at; void main() { at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const DISC_F = 'varying vec2 at; uniform float dark; void main() { gl_FragColor = vec4(.05, .15, .20, dark * (1. - smoothstep(.15, 1., length(at)))); }';
const PLAIN_V = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', PLAIN_F = 'uniform vec3 c; uniform float a; void main() { gl_FragColor = vec4(c, a); }';
const SKY_V = 'varying float y; void main() { y = position.y * .5 + .5; gl_Position = vec4(position.xy, .9999, 1.); }';
const SKY_F = 'varying float y; uniform float low; void main() { vec3 noon = mix(vec3(.90, .96, .94), vec3(.50, .78, .94), smoothstep(.15, 1., y)), late = mix(vec3(1., .86, .62), vec3(.55, .70, .90), smoothstep(.1, 1., y)); gl_FragColor = vec4(mix(noon, late, low), 1.); }';

const TURN = Math.PI / 180, SUN = new Vector3(-0.72, 0.8, 0.5).normalize(), NEAR_SUN = new Vector3(-0.42, 1, 0.3).normalize();
const once = (q: number) => (q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0), smooth = (q: number) => { const t = Math.min(1, Math.max(0, q)); return t * t * (3 - 2 * t); };
type Body = Record<string, Object3D>;
/** What each model does. t: seconds. tap: seconds since the last tap. The parts have the names of lesson.py. */
const MOVES: Record<string, (p: Body, t: number, tap: number, all: Object3D) => void> = {
  hop: (_p, _t, tap, all) => { all.position.y += 0.34 * Math.abs(Math.sin(Math.min(tap / 0.42, 2) * Math.PI)) * (tap < 0.42 ? 1 : 0.5); },
  puppy: (p, t, tap) => { const glad = Math.max(0, 1 - tap / 2.4); p.tail!.rotation.y = Math.sin(t * (glad ? 24 : 5)) * (0.22 + glad * 0.55); p.head!.rotation.set(Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.55) * 0.09, 0.26 * once(tap / 1.8)); },
  magar: (p, t, tap) => { p.jaw!.rotation.z = -0.05 - Math.sin(t * 0.9) * 0.03 - 0.52 * (once(tap / 0.7) + once((tap - 0.75) / 0.6)); },
  vahan: (p, t, tap) => { const high = 1 + 3.2 * Math.max(0, 1 - tap / 3); p.ship!.rotation.set(Math.sin(t * 0.9) * 0.025 * high, 0, Math.sin(t * 1.5) * 0.035 * high); p.ship!.position.y = Math.sin(t * 1.2) * 0.02 * high; p.flag!.position.set(0.05 - 2.03 * Math.sin(p.ship!.rotation.z), 2.03 + p.ship!.position.y, 2.03 * Math.sin(p.ship!.rotation.x)); p.flag!.rotation.y = Math.sin(t * 4) * 0.22; },
  dado: (p, _t, tap) => { const b = tap < 0.6 ? once(tap / 0.6) : tap < 1 ? 0.45 * once((tap - 0.6) / 0.4) : 0.15 * once((tap - 1) / 0.25); p.ball!.position.y = 0.92 + b * 0.75; p.ball!.rotation.set(0.35, 0, -0.3 - smooth(tap / 1.25) * Math.PI * 2); },
  batak: (p, t, tap) => { const f = Math.max(0, 1 - tap / 1.5), beat = f * Math.abs(Math.sin(t * 16)); p.wingl!.rotation.z = -beat * 1.1; p.wingr!.rotation.z = beat * 1.1; p.head!.rotation.set(Math.sin(t * 1.4) * 0.04 - f * 0.12, Math.sin(t * 0.7) * 0.14, 0); },
  patang: (p, t, tap, all) => { const loop = -smooth(tap / 1.5) * Math.PI * 2, wind = Math.sin(t * 1.2) * 0.07; all.position.x += Math.sin(t * 0.8) * 0.05; p.kite!.rotation.set(-0.08, 0, wind + loop); const a = wind + loop, r = 0.62 * 1.62; p.tail!.position.set(Math.sin(a) * r, 1.62 - Math.cos(a) * r, 0); p.tail!.rotation.z = Math.sin(t * 1.6 - 0.8) * 0.16 + once(tap / 1.5) * 0.7; },
  dhol: (p, _t, tap) => { const on = tap < 2.1 ? 1 : 0, l = on * Math.max(0, Math.sin(tap * 15)), r = on * Math.max(0, -Math.sin(tap * 15)); p.stickl!.rotation.z = 0.55 - 0.55 * (1 - smooth(tap / 0.1)) - l * 0.42; p.stickr!.rotation.z = -0.55 + 0.55 * (1 - smooth(tap / 0.1)) + r * 0.42; if (!on) { p.stickl!.rotation.z = 0.12; p.stickr!.rotation.z = -0.12; } },
  riksha: (p, t, tap, all) => { const q = tap / 2.4, x = q < 1 ? Math.sin(q * Math.PI * 2) * 0.42 * (1 - q * 0.3) : 0; for (const w of ['wheel1', 'wheel2', 'wheel3']) p[w]!.rotation.z = -x / 0.265; const a = all.rotation.y; all.position.x += x * Math.cos(a); all.position.z -= x * Math.sin(a); p.body!.position.y = q < 1 ? Math.abs(Math.sin(t * 26)) * 0.012 : 0; },
  yaan: (p, t, tap, all) => { const q = tap / 3, up = q < 1 ? smooth(q * 2.2) * (1 - smooth((q - 0.55) * 2.2)) : 0, on = q < 0.96 ? 1 : 0; all.position.y += up * 0.62; p.flame!.scale.setScalar(on * (0.75 + 0.2 * Math.sin(t * 43)) + 1e-4); p.flame!.visible = !!on; p.rocket!.position.x = up * Math.sin(t * 37) * 0.008; },
  robot: (p, t, tap) => { const q = tap / 2.4, up = smooth(q * 6) * (1 - smooth((q - 0.8) * 6)); p.armr!.rotation.z = 0.04 + up * (2.35 + Math.sin(t * 11) * 0.28); p.arml!.rotation.z = -0.04 - Math.sin(t * 1.1) * 0.05; p.head!.rotation.set(0, Math.sin(t * 0.6) * 0.12, up * 0.14); },
  computer: (p, t, tap) => { const a = Math.min(tap / 2.2, 1), loop = smooth(a) * Math.PI * 2; p.kite!.position.x = 0.18 + Math.sin(t * 0.7) * 0.08 - (a < 1 ? Math.sin(loop) * 0.16 : 0); p.kite!.position.y = 1.5 + Math.sin(t * 1.3) * 0.02 + (a < 1 ? (1 - Math.cos(loop)) * 0.05 : 0); p.kite!.rotation.z = Math.sin(t * 0.7 + 1) * 0.14 + (a < 1 ? Math.sin(loop) * 0.5 : 0); p.mouse!.position.x = 0.62 + (a < 1 ? Math.sin(loop) * 0.05 : 0); },
  /** Leaf and wood swim, coin and spoon go down. */
  bowl: (p, t, tap) => {
    const top = 0.72, fall = (from: number, q: number) => from - 4.2 * q * q;
    for (const [name, wait, x, z, a] of [['leaf', 0, -0.44, 0.24, 0.5], ['wood', 0.5, 0.30, -0.34, 0.35]] as const) {
      const q = Math.max(0, tap - wait), y = fall(1.75, q), dip = y < top ? Math.max(0, 1 - (q - 0.5) / 1.6) : 0, o = p[name]!; o.visible = tap > wait;
      o.position.set(x + Math.sin(t * 0.5 + a) * 0.04, y > top ? y : top + 0.012 * Math.sin(t * 1.8 + a) - Math.abs(Math.sin((q - 0.5) * 7)) * 0.13 * dip * dip, z + Math.cos(t * 0.4 + a) * 0.04); o.rotation.set(Math.sin(t * 1.5 + a) * 0.05, a + Math.sin(t * 0.3) * 0.2, Math.cos(t * 1.7 + a) * 0.05);
    }
    for (const [name, wait, x, z, floor, a] of [['coin', 1, 0.10, 0.30, 0.10, 0.2], ['spoon', 1.5, -0.22, -0.04, 0.16, 0.9]] as const) {
      const q = Math.max(0, tap - wait), y = fall(1.75, q), under = Math.max(0, q - 0.5), o = p[name]!, deep = Math.max(floor, top - under * 0.55), down = deep <= floor; o.visible = tap > wait;
      o.position.set(x + (down ? 0 : Math.sin(under * 6) * 0.05), y > top ? y : deep, z); o.rotation.set(down ? 0 : Math.sin(under * 5) * 0.4, a, down ? (name === 'spoon' ? 0.1 : 0) : Math.cos(under * 5) * 0.35);
    }
  },
  bridge: (p, _t, tap) => { ['coin1', 'coin2', 'coin3'].forEach((c, i) => { const q = tap - 0.35 * i, y = 1.75 - 4 * q * q, land = 0.855, o = p[c]!; o.visible = q > 0; o.position.y = y > land ? y : land + 0.05 * Math.max(0, 1 - (q - 0.47) * 3) * Math.abs(Math.sin((q - 0.47) * 14)); o.rotation.y = i; }); p.paper!.scale.y = 1 - 0.08 * once((tap - 0.45) / 0.9); },
  signpost: (p, _t, tap) => { p.post!.rotation.z = Math.max(0, 1 - tap / 1.2) * Math.sin(tap * 16) * 0.05; },
};
const DOES: Record<string, string> = { galudiyu: 'puppy', kutro: 'puppy' };
/** These play their small scene once when they come, because it is what the card tells. */
const PLAYS = new Set(['bowl', 'bridge']);

export async function show(canvas: HTMLCanvasElement, from: string): Promise<Turning> {
  let paper: WebGLRenderer; try { paper = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true }); } catch { throw Object.assign(new Error('This phone cannot draw in 3D'), { name: 'No3D' }); }
  paper.outputColorSpace = LinearSRGBColorSpace; paper.setClearColor(new Color(0), 0);
  const scene = new Scene(), eye = new PerspectiveCamera(26, 1, 0.1, 60), stuff = new Set<{ dispose(): void }>(), sun = { value: SUN.clone() }, sunlight = { value: new Vector3(2.75, 2.45, 1.95) };
  const keep = <T extends { dispose(): void }>(x: T) => { stuff.add(x); return x; };
  const solid = keep(new ShaderMaterial({ uniforms: { sun, sunlight }, vertexShader: V, fragmentShader: F, side: 2 }));
  const clear = (thick: number) => keep(new ShaderMaterial({ uniforms: { sun, sunlight, thick: { value: thick } }, vertexShader: V, fragmentShader: CLEAR, side: 2, transparent: true, depthWrite: false })), water = clear(0.42), glass = clear(0.07);
  const press = { value: new Matrix4() }, reach = { value: 2 }, dark = { value: 0.2 };
  const flat = keep(new ShaderMaterial({ uniforms: { press, reach, dark }, vertexShader: FLAT_V, fragmentShader: FLAT_F, transparent: true, depthWrite: false, side: 2, stencilWrite: true, stencilFunc: EqualStencilFunc, stencilRef: 0, stencilZPass: IncrementStencilOp }));
  const plain = (colour: string, a = 1) => keep(new ShaderMaterial({ uniforms: { c: { value: new Color(colour) }, a: { value: a } }, vertexShader: PLAIN_V, fragmentShader: PLAIN_F, transparent: a < 1, depthWrite: a === 1, side: 2 }));
  const add = (g: BufferGeometry, m: Material, into: Object3D = scene) => { const o = new Mesh(g, m); o.frustumCulled = false; into.add(o); return o; };
  const files = new Map<string, Promise<Parts>>();
  const get = (name: string) => { let p = files.get(name); if (!p) { p = fetch(`${from}${name}.glb`).then(async (r) => { if (!r.ok) throw new Error(`${r.status}`); return read(await r.arrayBuffer()); }); p.catch(() => files.delete(name)); files.set(name, p); } return p; };

  /** A model with its parts, its shadow, and how much room it needs. */
  interface Thing { name: string; all: Group; parts: Body; shadow: Group; radius: number; low: number; high: number }
  const build = (name: string, file: Parts): Thing => {
    const all = new Group(), shadow = new Group(), parts: Body = {}; let radius = 0, low = 9, high = -9;
    for (const [part, g] of Object.entries(file.meshes)) {
      const at = file.at[part]!, m = part === 'water' ? water : part === 'glass' ? glass : solid, o = add(keep(g), m, all); o.position.set(...at); parts[part] = o; if (m !== solid) o.renderOrder = m === water ? 4 : 5;
      const p = g.getAttribute('position'); if (part !== 'flame') for (let i = 0; i < p.count; i++) { radius = Math.max(radius, Math.hypot(p.getX(i) + at[0], p.getZ(i) + at[2])); low = Math.min(low, p.getY(i) + at[1]); high = Math.max(high, p.getY(i) + at[1]); }
      if (!['water', 'glass', 'flame', 'sea', 'sun', 'ground'].includes(part) && !MODELS[name]!.flies) { const s = add(g, flat, shadow); s.renderOrder = 2; s.matrixAutoUpdate = false; s.userData.of = o; }
    }
    return { name, all, parts, shadow, radius, low, high };
  };
  const press2 = (to: Vector3, y: number) => { press.value.set(1, -to.x / to.y, 0, (to.x / to.y) * y, 0, 0, 0, y, 0, -to.z / to.y, 1, (to.z / to.y) * y, 0, 0, 0, 1); };

  // The ground: a soft dark spot, and two arrows that say "turn me" until the child has done it
  const disc = add(keep(new CircleGeometry(1, 28).rotateX(-Math.PI / 2)), keep(new ShaderMaterial({ uniforms: { dark: { value: 0.26 } }, vertexShader: DISC_V, fragmentShader: DISC_F, transparent: true, depthWrite: false }))); disc.renderOrder = 1;
  const bow = (): BufferGeometry => {
    const p: number[] = [], index: number[] = [], n = 20, wide = 52 * TURN, inner = 0.965, outer = 1.035, put = (r: number, a: number) => { p.push(Math.sin(a) * r, 0, Math.cos(a) * r); };
    for (let i = 0; i <= n; i++) { const a = -wide + (i / n) * 2 * wide; put(inner, a); put(outer, a); if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
    for (const s of [-1, 1]) { const k = p.length / 3; put(0.89, s * wide); put(1.11, s * wide); put(1, s * (wide + 0.24)); index.push(k, k + 1, k + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index); return keep(g);
  };
  const arrows = add(bow(), plain('#C4125F', 0.999)); arrows.renderOrder = 3; let knows = false, hint = 1;
  const sky = add(keep(new PlaneGeometry(2, 2)), keep(new ShaderMaterial({ uniforms: { low: { value: 0 } }, vertexShader: SKY_V, fragmentShader: SKY_F, depthTest: false, depthWrite: false }))); sky.renderOrder = -9;
  const path = new Group(); scene.add(path); const dot = keep(new CircleGeometry(0.022, 10)), dots = plain('#E08A00', 0.55);

  let now: Thing | undefined, guest: Thing | undefined, ticket = 0, w = 1, h = 1, last = 0, t = 0, tapped = 99, angle = 0, speed = 0, tilt = 0, hour = -0.62, goal = 0.35, held = false, intro = 0, rest = 0, centre = 0.5;
  const isSun = () => now?.name === 'shadow';
  const HOURS = 74 * TURN, sunAt = (q: number) => new Vector3(Math.sin(q * HOURS), Math.cos(q * HOURS) * 0.88, -Math.cos(q * HOURS) * 0.48).normalize();
  /** The camera stands so that the model fits, however it is turned. */
  const frame = () => {
    if (!now) return; const { name } = now, aspect = w / h, grow = MODELS[name]!.grow ?? 1, half = Math.tan((eye.fov / 2) * TURN), r = isSun() ? 1.62 : now.radius;
    const low = isSun() ? -0.42 : name === 'bowl' ? -0.2 : now.low, high = isSun() ? 2.05 : name === 'bowl' ? 1.35 : name === 'bridge' ? 1.0 : now.high, pitch = (name === 'bowl' ? 27 : name === 'bridge' ? 25 : isSun() ? 17 : 13) * TURN, tall = ((high - low) / 2) * Math.cos(pitch) + r * Math.sin(pitch) * 0.8;
    const d = Math.max(tall / half, r / half / aspect) * (isSun() ? 0.94 : 1.07) / grow + r * 0.66; centre = (low + high) / 2;
    eye.aspect = aspect; eye.position.set(0, centre + Math.sin(pitch) * d, Math.cos(pitch) * d); eye.lookAt(0, centre, 0); eye.updateProjectionMatrix();
  };
  const put = (thing: Thing | undefined, into: Object3D | null) => { if (thing) for (const g of [thing.all, thing.shadow]) { if (into) into.add(g); else g.removeFromParent(); } };

  const me: Turning = {
    triangles: 0,
    async open(name, own) {
      const mine = ++ticket, [file, animal] = await Promise.all([get(name), own ? get(own) : null]); if (mine !== ticket) return;
      put(now, null); put(guest, null); guest = undefined; now = build(name, file); put(now, scene);
      if (own && animal) { guest = build(own, animal); put(guest, scene); now.parts.stick!.visible = now.parts.stones!.visible = false; now.shadow.visible = false; }
      angle = MODELS[name]!.turn * TURN; speed = 0; tilt = 0; held = false; tapped = PLAYS.has(name) ? 0 : 99; intro = 0; rest = 0; hint = 1; hour = -0.85; goal = 0.3;
      const under = Math.min(now.radius, 1.25); disc.scale.setScalar(under * 1.18); disc.visible = !MODELS[name]!.flies && !isSun(); arrows.scale.setScalar(Math.min(now.radius * 1.02, name === 'bowl' ? 0.86 : 1.28)); sky.visible = isSun() || name === 'bowl'; arrows.visible = !isSun();
      path.clear(); if (isSun()) for (let i = 0; i <= 20; i++) { const s = sunAt(-1 + i / 10).multiplyScalar(1.78), o = add(dot, dots, path); o.position.copy(s); }
      frame();
    },
    fetch(name) { get(name).catch(() => {}); },
    draw(time) {
      if (!now) return; const dt = last ? Math.min((time - last) / 1000, 0.1) : 0; last = time; t += dt; tapped += dt; intro += dt; rest += dt;
      const { all, parts, name } = now;
      all.position.set(0, 0, 0);
      if (isSun()) {
        if (!held && intro < 6) hour += (goal - hour) * Math.min(1, dt * 1.1); // once by itself, so the child sees that the sun moves
        const s = sunAt(hour), low = smooth((Math.abs(hour) - 0.45) / 0.55); sun.value.copy(s); sunlight.value.set(2.75, 2.45 - low * 0.75, 1.95 - low * 1.1); parts.sun!.position.copy(s).multiplyScalar(1.78); parts.sun!.rotation.set(0, 0, t * 0.25); parts.sun!.scale.setScalar(1 + 0.03 * Math.sin(t * 2.4));
        press2(s, 0.006); reach.value = 1.47; dark.value = 0.42; (sky.material as ShaderMaterial).uniforms.low!.value = low;
        if (guest) { guest.all.scale.setScalar(0.52); guest.all.position.y = 0; guest.all.rotation.y = 0.12 * Math.sin(t * 0.6); MOVES.hop!(guest.parts, t, tapped, guest.all); }
      } else {
        if (!held) { angle += speed * dt; speed *= Math.exp(-dt * (name === 'bhamardo' ? 0.7 : 2.6)); tilt += (0 - tilt) * Math.min(1, dt * 4); }
        const swing = intro < 2.6 && !knows ? Math.sin((intro / 2.6) * Math.PI * 2) * 0.42 * (1 - intro / 3.4) : 0, sway = Math.sin(t * 0.8) * 0.035;
        sun.value.copy(SUN); sunlight.value.set(2.75, 2.45, 1.95); press2(NEAR_SUN, now.low + 0.004); reach.value = Math.max(1.5, now.radius * 1.35); dark.value = 0.2; disc.position.y = now.low + 0.002; arrows.position.y = now.low + 0.012;
        if (name === 'bhamardo') { const fast = Math.min(1, Math.abs(speed) / 9), lean = 0.30 * (1 - fast) + 0.03; all.rotation.set(0, 0, 0); all.rotation.order = 'YXZ'; all.rotation.set(tilt * 0.3 + Math.cos(t * 1.7) * lean * 0.35, 0, Math.sin(t * 1.7) * lean * 0.35 - lean * 0.6); parts.top!.rotation.y = angle + swing + t * 0.35; } else { all.rotation.order = 'XYZ'; all.rotation.set(tilt, angle + swing + sway, 0); }
        const does = MOVES[DOES[name] ?? name] ?? MOVES.hop!; does(parts, t, tapped, all);
        hint += ((knows ? 0 : 1) - hint) * Math.min(1, dt * 3); (arrows.material as ShaderMaterial).uniforms.a!.value = hint * (0.62 + 0.3 * Math.sin(t * 3)) * smooth((intro - 0.5) * 2); arrows.rotation.y = Math.sin(t * 1.5) * 0.1; arrows.visible = hint > 0.02;
      }
      for (const thing of [now, guest]) if (thing) { thing.all.updateMatrixWorld(true); for (const s of thing.shadow.children) { const o = s.userData.of as Object3D; s.matrix.copy(o.matrixWorld); s.visible = o.visible; } }
      paper.render(scene, eye); me.triangles = paper.info.render.triangles;
    },
    resize(width, height, dotsEach) { w = width; h = height; paper.setPixelRatio(dotsEach); paper.setSize(w, h, false); frame(); },
    turn(x, y) {
      held = knows = true; rest = 0; intro = 9;
      if (isSun()) { hour = Math.max(-1, Math.min(1, hour + (x / w) * 2.3)); return; }
      const step = (x / w) * Math.PI * 1.25, dt = 1 / 60; angle += step; speed = speed * 0.6 + (step / dt) * 0.4; tilt = Math.max(-0.3, Math.min(0.55, tilt + (y / h) * 1.4));
    },
    letGo() { held = false; rest = 0; speed = Math.max(-16, Math.min(16, speed)); },
    tap() { tapped = 0; rest = 0; if (now?.name === 'bhamardo') speed = 15; },
    at: () => (isSun() ? hour : angle / TURN),
    calm: () => rest > 20 && Math.abs(speed) < 0.2,
    stop() { ticket++; for (const s of stuff) s.dispose(); paper.dispose(); paper.forceContextLoss(); },
  };
  return me;
}
