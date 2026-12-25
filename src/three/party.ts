// The celebration at the end of a stage, in 3D: what happens when (only sums, so it can be tested), and the flowers that rain.
// It plays inside the village of Home (village.ts), so nearly everything it needs is on the phone already.
import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, ShaderMaterial, Vector4 } from 'three';
import type { MapPlace, Point, Shape } from './view.ts';
import { smooth } from './moves.ts';

/** What village.ts needs to know to celebrate. */
export interface Party { /** The camera comes from here. Without it: from close to the child's animal. */ from: MapPlace | null; /** The cloud over this place goes away. */ opens: MapPlace | null; /** The thing of Stages 4 to 8 that stands beside the animal (public/models/). */ star: string | null; models: string }

/** After so many seconds everything is calm, and the village is as on Home. */
export const END = 9;
/** How low the kite begins: when the camera starts at a place, or close to the animal. */
export const LOW = { place: -4.2, near: -2 };
/** The camera flies back to the village, then the kite climbs, then its loop, and from FREE on it flies as on Home (seconds). */
const BACK = [0.6, 2.3], CLIMB = [2.3, 3.6], LOOP = [3.6, 5.1], FREE = 6;
export interface Moment { /** 0: the camera is at the place, 1: it is back. */ back: number; /** Where the kite is led to (metres from its place), or null: it flies free. */ hand: { x: number; y: number } | null; /** Its loop (radians). */ spin: number; /** How big it is drawn, 0 to 1. While the camera comes from a place there is no kite: it could come before a roof. */ kite: number; /** How high the animal jumps (metres). */ hop: number; /** The next place is free of its cloud. */ open: boolean; /** Seconds since the thing of the stage began to do its trick. */ show: number }
/** `side`: how far the kite may go to the side here. `start`: how low it begins. Beside the thing of a stage the camera is close, and a low kite would hang before the buttons. */
export function momentAt(t: number, side: number, start = LOW.place): Moment {
  const r = Math.min(0.95, side), climb = smooth((t - CLIMB[0]!) / (CLIMB[1]! - CLIMB[0]!)), q = smooth((t - LOOP[0]!) / (LOOP[1]! - LOOP[0]!)), a = q * 2 * Math.PI;
  // Up to the lowest point of the round, once round (flatter at the top, where the buttons of the page are), and then to its place.
  const settle = smooth((t - LOOP[1]!) / (FREE - LOOP[1]!)), low = start + (-r - start) * climb;
  const hops = t > 2.6 && t < 6.2 ? Math.abs(Math.sin(((t - 2.6) / 0.9) * Math.PI)) * 0.55 : 0;
  return { back: smooth((t - BACK[0]!) / (BACK[1]! - BACK[0]!)), kite: start === LOW.near ? 1 : smooth((t - BACK[1]!) / 0.8), hand: t < FREE ? { x: Math.sin(a) * r * (1 - settle), y: t < LOOP[0]! ? low : -Math.cos(a) * r * (1 - settle) * (Math.cos(a) < 0 ? 0.6 : 1) } : null, spin: t >= END ? 0 : -a, hop: hops, open: t > 4.6, show: t < 2.4 ? 99 : t < 5.6 ? t - 2.4 : t < END ? t - 5.6 : 99 };
}

/** Where the thing of the stage stands, how it is turned, and its size. On a phone in front of the animal, between the houses. */
export const STAR: Record<Shape, { at: Point; turn: number; size: number }> = { tall: { at: [0.1, 0, 3.5], turn: -14, size: 0.72 }, wide: { at: [2.5, 0, 0.6], turn: -18, size: 0.95 } };
/** The camera begins here, close to the animal and the thing beside it. On a computer they stand right of the words, on an upright tablet above them. */
export const near = (shape: Shape, upright: boolean): { eye: Point; look: Point } => {
  if (shape === 'tall') return { eye: [0.1, 4.6, 12.4], look: [0.1, 1.5, 1.6] };
  const x = upright ? 1.2 : -0.5; return { eye: [x, 3.6, upright ? 11.6 : 10.4], look: [x, 1.5, -0.4] };
};

const FLOWER_V = `
attribute vec4 seed; attribute float leaf; varying vec3 tint; uniform float time; uniform vec4 field; uniform float top, size;
vec3 colour(float k) { return k < .42 ? vec3(1., .70, .10) : k < .68 ? vec3(.98, .50, .10) : k < .88 ? vec3(.86, .16, .46) : vec3(1., .97, .88); }
void main() {
  float s = time - 2.2 - seed.z * 4.2, speed = 2.6 + 1.5 * fract(seed.w * 7.3), y = top - s * speed, down = step(y, .06), turn = seed.w * 40.;
  vec3 p = position * size * (.8 + .5 * fract(seed.w * 3.7)) * step(0., s);
  float a = (1. - down) * (s * (2. + 2. * seed.w) + turn), b = turn + (1. - down) * s * 1.6;
  p = vec3(p.x, p.y * cos(a) - p.z * sin(a), p.y * sin(a) + p.z * cos(a)); p = vec3(p.x * cos(b) + p.z * sin(b), p.y, p.z * cos(b) - p.x * sin(b));
  float sway = sin(min(s, (top - .06) / speed) * 1.9 + turn) * .45;
  p += vec3(field.x + (seed.x - .5) * field.z + sway, max(y, .06 + seed.w * .02), field.y + (seed.y - .5) * field.w);
  tint = mix(colour(seed.w), vec3(.72, .30, .04), leaf * .55); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
/** How many flowers fall. */
export const petals = (rich: boolean, star: boolean): number => (rich ? 150 : star ? 45 : 60);
/** Marigolds and roses that rain on the village: `many` flowers of ten triangles. They stay on the grass. */
export function flowers(shape: Shape, child: Point, many: number, time: { value: number }): { shape: InstancedBufferGeometry; colour: ShaderMaterial } {
  const g = new InstancedBufferGeometry(), p = [0, 0.05, 0], leaf = [1], index: number[] = [], n = 10;
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, r = i % 2 ? 0.55 : 1; p.push(Math.cos(a) * r, i % 2 ? 0.02 : -0.02, Math.sin(a) * r); leaf.push(i % 2 ? 0.5 : 0); index.push(0, 1 + ((i + 1) % n), 1 + i); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('leaf', new BufferAttribute(new Float32Array(leaf), 1)); g.setIndex(index); g.instanceCount = many;
  // Spread evenly, not by chance, so that no side stays empty.
  const seed = Float32Array.from({ length: many * 4 }, (_, i) => ((Math.floor(i / 4) + 1) * [0.7549, 0.5698, 0.6180, 0.4387][i % 4]!) % 1); g.setAttribute('seed', new InstancedBufferAttribute(seed, 4));
  const field = shape === 'tall' ? [child[0], child[2] + 1.5, 9, 11] : [child[0], child[2] + 1.5, 26, 14];
  return { shape: g, colour: new ShaderMaterial({ uniforms: { time, field: { value: new Vector4(...field) }, top: { value: shape === 'tall' ? 15 : 13 }, size: { value: shape === 'tall' ? 0.2 : 0.22 } }, vertexShader: FLOWER_V, fragmentShader: 'varying vec3 tint; void main() { gl_FragColor = vec4(tint, 1.); }', side: 2 }) };
}
