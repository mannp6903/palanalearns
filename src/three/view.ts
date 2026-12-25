// Where the camera stands, and where the places are. The page (names and buttons), the still picture and the 3D village
// all use these numbers, so they always fit on each other. Metres: x to the right, y up, z towards the child.
// The Blender programs read this file too (scripts/models/village.py).
export type Shape = 'tall' | 'wide';
export type Point = readonly [x: number, y: number, z: number];
export const MAP_PLACES = ['school', 'lake', 'home', 'bus'] as const;
export type MapPlace = (typeof MAP_PLACES)[number];
export type Spot = MapPlace | 'child' | 'kite';
export interface View { /** Opening of the camera from top to bottom, in degrees. */ fov: number; eye: Point; look: Point; spots: Record<Spot, Point>; /** How big each place is drawn. */ grow: Record<MapPlace, number> }

/** From this width of the window on (px), the wide picture is used. */
export const WIDE_FROM = 700;
export const shapeFor = (width: number): Shape => (width < WIDE_FROM ? 'tall' : 'wide');

export const VIEWS: Record<Shape, View> = {
  tall: {
    fov: 36, eye: [0, 24, 34], look: [0, 3.5, -10],
    spots: { school: [-3.9, 0, -6.4], lake: [3.9, 0, -6.4], home: [-3.1, 0, 4], bus: [3.1, 0, 4], child: [0.1, 0, 0.7], kite: [0, 13, -0.7] },
    grow: { school: 0.8, lake: 0.94, home: 0.74, bus: 0.74 },
  },
  wide: {
    fov: 34, eye: [0, 15, 34], look: [0, 5.2, -6],
    spots: { school: [-12, 0, -8.6], lake: [11.6, 0, -9.4], home: [-6.6, 0, 5], bus: [7.4, 0, 5], child: [0, 0, -0.6], kite: [0, 10.3, -1] },
    grow: { school: 1.1, lake: 1.1, home: 0.86, bus: 0.86 },
  },
};

/** Where the camera comes to rest after a tap on a place. In the wide village it comes from the middle, because trees stand before the school and the lake (a test looks for them). */
export function arrive(shape: Shape, place: MapPlace): { eye: Point; look: Point } {
  const [x, , z] = VIEWS[shape].spots[place], g = VIEWS[shape].grow[place], side = shape === 'tall' ? 0 : { school: 3, lake: -3, home: 0, bus: 0 }[place];
  return { eye: [x + side * g, 4.6 * g, z + 10.5 * g], look: [x, 1.5 * g, z - 2 * g] };
}

/** How wide the kite is drawn, as a part of the picture's height: for a new child it is the one big button. It then flies a little lower (`drop`, metres). */
export const KITE = { known: { wide: 0.27, drop: 0 }, fresh: { wide: 0.28, drop: 0.8 } } as const;

/** So many metres higher flies the kite of a child who has finished everything than the kite of a child who begins. */
export const RISE = 1.4;

/** The roofs, in metres from the middle of their place, before `grow`: left and right end, and the highest line at the back and in front (height, depth). A test compares them with the models. */
const ROOFS: Record<MapPlace, { x: readonly [number, number]; at: readonly (readonly [y: number, z: number])[] }> = {
  school: { x: [-3.87, 3.87], at: [[4.33, -3.35], [2.5, -0.5], [2.7, -5.4]] },
  lake: { x: [0.3, 4], at: [[2.62, -7.3], [3.1, -5.2], [2.3, -4.8]] }, // the dairy with its sign
  home: { x: [-3.07, 3.07], at: [[4.17, -3.85], [2.4, -0.5], [2.7, -5.5]] },
  bus: { x: [-2.9, 3.4], at: [[2.9, -3.1], [2.7, -0.4], [3.4, -0.9]] }, // with its sign
};

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Point): Point => { const n = Math.sqrt(dot(a, a)); return [a[0] / n, a[1] / n, a[2] / n]; };
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Where a point of the village lies in the picture. All numbers are parts of the picture's height:
 * x from the middle (left is minus), y from the top, size of one metre at that place. `camera`: seen from somewhere else than usual.
 */
export function project(shape: Shape, point: Point, camera: { eye: Point; look: Point } = VIEWS[shape]): { x: number; y: number; size: number } {
  const { fov } = VIEWS[shape], { eye, look } = camera;
  const ahead = unit(minus(look, eye)), right = unit(cross(ahead, [0, 1, 0])), up = cross(right, ahead), d = minus(point, eye);
  const size = 1 / (dot(d, ahead) * 2 * Math.tan((fov * Math.PI) / 360));
  return { x: dot(d, right) * size, y: 0.5 - dot(d, up) * size, size };
}

/** The corners of the four roofs, in metres of the village. */
export const roofCorners = (shape: Shape): Point[][] => MAP_PLACES.map((id) => { const [x, , z] = VIEWS[shape].spots[id], g = VIEWS[shape].grow[id], { x: ends, at } = ROOFS[id]; return at.flatMap(([y, d]) => ends.map((e): Point => [x + e * g, y * g, z + d * g])); });
/** A roof in the picture, as a box: parts of the picture's height, like `project`. */
export interface Roof { left: number; right: number; top: number }
export const roofs = (shape: Shape): Roof[] => roofCorners(shape).map((corners) => {
  const all = corners.map((p) => project(shape, p));
  return { left: Math.min(...all.map((p) => p.x)), right: Math.max(...all.map((p) => p.x)), top: Math.min(...all.map((p) => p.y)) };
});

/** The other way round: which point at the depth z lies at this place in the picture? */
export function unproject(shape: Shape, x: number, y: number, z: number): { x: number; y: number } {
  const { fov, eye, look } = VIEWS[shape], wide = 2 * Math.tan((fov * Math.PI) / 360);
  const ahead = unit(minus(look, eye)), right = unit(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
  const way = ahead.map((a, i) => a + right[i]! * x * wide + up[i]! * (0.5 - y) * wide) as unknown as Point, far = (z - eye[2]) / way[2];
  return { x: eye[0] + way[0] * far, y: eye[1] + way[1] * far };
}
