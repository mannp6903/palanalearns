// One 3D model on a lesson card: it stands on the card, turns under the finger and does its own small thing after a tap.
// The models were drawn in Blender (scripts/models/lesson.py). Here the sun shines on them, so the light stays where it is while they turn.
// Only loaded when the phone can do it (src/client/turn.ts). One canvas for all cards of a lesson.
import { BufferAttribute, BufferGeometry, CircleGeometry, ColorManagement, Color, EqualStencilFunc, Group, IncrementStencilOp, LinearSRGBColorSpace, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector3, WebGLRenderer, type Material, type Object3D } from 'three';
import { read, type Parts } from './glb.ts';
import { LIGHT, LIT_F, LIT_V, SUN, SUNLIGHT } from './light.ts';
import { MODELS } from './models.ts';
import { move, PLAYS, smooth, type Body } from './moves.ts';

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

const TURN = Math.PI / 180, NEAR_SUN = new Vector3(-0.42, 1, 0.3).normalize();
export async function show(canvas: HTMLCanvasElement, from: string): Promise<Turning> {
  let paper: WebGLRenderer; try { paper = new WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true }); } catch { throw Object.assign(new Error('This phone cannot draw in 3D'), { name: 'No3D' }); }
  paper.outputColorSpace = LinearSRGBColorSpace; paper.setClearColor(new Color(0), 0);
  const scene = new Scene(), eye = new PerspectiveCamera(26, 1, 0.1, 60), stuff = new Set<{ dispose(): void }>(), sun = { value: SUN.clone() }, sunlight = { value: SUNLIGHT.clone() };
  const keep = <T extends { dispose(): void }>(x: T) => { stuff.add(x); return x; };
  const solid = keep(new ShaderMaterial({ uniforms: { sun, sunlight }, vertexShader: LIT_V, fragmentShader: LIT_F, side: 2 }));
  const clear = (thick: number) => keep(new ShaderMaterial({ uniforms: { sun, sunlight, thick: { value: thick } }, vertexShader: LIT_V, fragmentShader: CLEAR, side: 2, transparent: true, depthWrite: false })), water = clear(0.42), glass = clear(0.07);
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
        if (guest) { guest.all.scale.setScalar(0.52); guest.all.position.y = 0; guest.all.rotation.y = 0.12 * Math.sin(t * 0.6); move('hop', guest.parts, t, tapped, guest.all); }
      } else {
        if (!held) { angle += speed * dt; speed *= Math.exp(-dt * (name === 'bhamardo' ? 0.7 : 2.6)); tilt += (0 - tilt) * Math.min(1, dt * 4); }
        const swing = intro < 2.6 && !knows ? Math.sin((intro / 2.6) * Math.PI * 2) * 0.42 * (1 - intro / 3.4) : 0, sway = Math.sin(t * 0.8) * 0.035;
        sun.value.copy(SUN); sunlight.value.copy(SUNLIGHT); press2(NEAR_SUN, now.low + 0.004); reach.value = Math.max(1.5, now.radius * 1.35); dark.value = 0.2; disc.position.y = now.low + 0.002; arrows.position.y = now.low + 0.012;
        if (name === 'bhamardo') { const fast = Math.min(1, Math.abs(speed) / 9), lean = 0.30 * (1 - fast) + 0.03; all.rotation.set(0, 0, 0); all.rotation.order = 'YXZ'; all.rotation.set(tilt * 0.3 + Math.cos(t * 1.7) * lean * 0.35, 0, Math.sin(t * 1.7) * lean * 0.35 - lean * 0.6); parts.top!.rotation.y = angle + swing + t * 0.35; } else { all.rotation.order = 'XYZ'; all.rotation.set(tilt, angle + swing + sway, 0); }
        move(name, parts, t, tapped, all);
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
