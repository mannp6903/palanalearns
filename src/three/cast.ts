// Who and what lives in the village besides the still things: how many, and where. Only numbers, so tests can count them.
// The places that never move come from public/village/tall.glb and wide.glb (made by scripts/models/village.py).
import { project, VIEWS, type Point, type Shape } from './view.ts';

/** Where the middle of the lake is, and how wide the water is (x and z). The same numbers as pond() in scripts/models/village.py. */
export function pond(shape: Shape): { x: number; z: number; rx: number; rz: number } {
  const [x, , z] = VIEWS[shape].spots.lake, g = VIEWS[shape].grow.lake;
  return { x: x + 0.1 * g, z: z - 2.05 * g, rx: 3.05 * g, rz: 1.42 * g };
}

interface Stand { at: Point; turn?: number; size: number; /** Only on computers. */ rich?: true }
export interface Cast {
  /** Middle of the road, and where the bus waits. */
  bus: Stand;
  buffalo: Stand;
  /** They swim round the lake: `at` begins with how far along the round each one starts (radians). */
  ducks: Stand[];
  hens: Stand[];
  people: (Stand & { who: 'teacher' | 'farmer' | 'girl' })[];
  /** White clouds that drift in the sky. A cloud over a place that is still to come is extra. */
  clouds: Stand[];
  birds: number;
}

const lake = { tall: pond('tall'), wide: pond('wide') };
export const CAST: Record<Shape, Cast> = {
  tall: {
    bus: { at: [0.1, 0, 6.95], size: 0.72 },
    buffalo: { at: [lake.tall.x + 1.25, -0.62, lake.tall.z - 0.42], turn: 205, size: 0.9 },
    ducks: [{ at: [0, 0, 0], size: 0.92 }, { at: [2.1, 0, 0], size: 0.92 }],
    hens: [{ at: [-5.0, 0, 5.0], turn: -20, size: 0.8 }, { at: [-1.75, 0, 5.15], turn: 200, size: 0.72 }],
    people: [{ who: 'teacher', at: [-3.05, 0, -5.75], turn: 12, size: 0.98 }, { who: 'girl', at: [-1.5, 0, -4.35], turn: 28, size: 0.95 }],
    clouds: [{ at: [-7.5, 15.6, -24], size: 1.5 }, { at: [6.6, 18.4, -26], size: 1.25 }],
    birds: 5,
  },
  wide: {
    bus: { at: [2.4, 0, 7.55], size: 0.86 },
    buffalo: { at: [lake.wide.x + 1.5, -0.66, lake.wide.z - 0.5], turn: 205, size: 1.05 },
    ducks: [{ at: [0, 0, 0], size: 1.05 }, { at: [2.1, 0, 0], size: 1.05 }, { at: [4.2, 0, 0], size: 0.95, rich: true }],
    hens: [{ at: [-9.6, 0, 6.0], turn: -20, size: 0.95 }, { at: [-9.0, 0, 5.65], turn: 60, size: 0.85, rich: true }, { at: [-4.0, 0, 6.0], turn: 200, size: 0.9 }],
    people: [
      { who: 'teacher', at: [-10.7, 0, -7.7], turn: 14, size: 1.12 }, { who: 'girl', at: [-7.0, 0, -7.2], turn: 25, size: 1.05 },
      { who: 'girl', at: [0.75, 0, -7.6], turn: 200, size: 1.05, rich: true }, { who: 'farmer', at: [4.4, 0, -14.6], turn: -20, size: 1.1, rich: true },
    ],
    clouds: [{ at: [-20, 15.6, -30], size: 2.1 }, { at: [17, 17.2, -34], size: 2.4 }, { at: [-3, 19.4, -38], size: 1.7, rich: true }, { at: [33, 14, -30], size: 1.9, rich: true }],
    birds: 7,
  },
};

/** Who of a list is drawn on this device. */
export const here = <T extends Stand>(list: T[], rich: boolean): T[] => list.filter((s) => rich || !s.rich);

/** Small plants that a phone or tablet draws only in part: this share of them, picked evenly over the whole field. */
const FEW: Record<string, number> = { wheat: 0.3, crop: 0.3, tuft: 0.5, bloom: 0.5 }, FAR = { tall: 1, wide: 0.5 };

/** The plants of one kind that are drawn. `places` has five numbers for each (glb.ts). A phone or tablet leaves out some small ones, and those beyond the edge of its screen. */
export function planted(shape: Shape, kind: string, places: Float32Array, rich: boolean): number[] {
  const all = Array.from({ length: places.length / 5 }, (_, i) => i); if (rich) return all;
  const edge = shape === 'tall' ? 0.62 : 0.98; // half of the widest such screen, and half a tree
  const x = (i: number) => project(shape, [places[i * 5]!, places[i * 5 + 1]!, places[i * 5 + 2]!]).x, seen = all.filter((i) => Math.abs(x(i)) < edge).sort((a, b) => x(a) - x(b));
  const share = kind === 'far' ? FAR[shape] : (FEW[kind] ?? 1);
  return seen.filter((_, n) => Math.floor((n + 1) * share) > Math.floor(n * share));
}

/** What stays away in the celebration (`star`: when the thing of Stages 4 to 8 stands beside the animal). The bus is on its way then: it would stand before the camera.
 *  A phone or tablet also leaves out what is small or far away, so that it stays under 25,000 triangles with the flowers that rain (tests/unit/models.test.ts). */
export const staysAway = (shape: Shape, rich: boolean, star: boolean): ReadonlySet<string> => new Set([
  ...(star ? ['bus'] : []), ...(rich ? [] : ['birds', ...(star ? ['hens', 'people', 'ducks', ...(shape === 'wide' ? ['tuft', 'bloom', 'crop'] : [])] : [])]),
]);

/** On a phone the trees at the end of the fields fill much of the sky's edge. So they are drawn rounder there. A computer has round ones already (more.glb). */
export const drawnAs = (shape: Shape, kind: string, rich: boolean): string => (kind === 'far' && shape === 'tall' && !rich ? 'farround' : kind);

/** The spool: where it hangs on the animal (or stands on the grass for a new child), how big it is, and where the string leaves it. Metres. */
export function spool(shape: Shape, known: boolean): { child: number; at: Point; size: number; string: Point } {
  const tall = shape === 'tall', child = known ? (tall ? 1.42 : 1.3) : 1, size = known ? 0.85 : tall ? 1.05 : 1.5, [x, , z] = VIEWS[shape].spots.child;
  const at: Point = known ? [0, 0.72, 0.62] : tall ? [0.26, 0.5, 0] : [0, 0.22, 0]; // new child on a phone: between the straw and the bus stand
  return { child, at, size, string: [x + (at[0] + 0.42 * (known || !tall ? 1 : 0.8)) * child, at[1] * child, z + at[2] * child] };
}
