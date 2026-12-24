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
    spots: { school: [-3.9, 0, -6.4], lake: [3.9, 0, -6.4], home: [-3.1, 0, 4], bus: [3.1, 0, 4], child: [0.1, 0, 0.7], kite: [0, 11.6, -0.7] },
    grow: { school: 0.94, lake: 0.94, home: 0.74, bus: 0.74 },
  },
  wide: {
    fov: 34, eye: [0, 15, 34], look: [0, 5.2, -6],
    spots: { school: [-12, 0, -8.6], lake: [11.6, 0, -9.4], home: [-6.6, 0, 5], bus: [7.4, 0, 5], child: [0, 0, -0.6], kite: [0, 10.3, -1] },
    grow: { school: 1.1, lake: 1.1, home: 0.86, bus: 0.86 },
  },
};

/** How wide the kite is drawn, as a part of the picture's height: for a new child it is the one big button. It then flies a little lower (`drop`, metres). */
export const KITE = { known: { wide: 0.27, drop: 0 }, fresh: { wide: 0.3, drop: 0.8 } } as const;

/** So many metres higher flies the kite of a child who has finished everything than the kite of a child who begins. */
export const RISE = 1.4;

const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Point): Point => { const n = Math.sqrt(dot(a, a)); return [a[0] / n, a[1] / n, a[2] / n]; };
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Where a point of the village lies in the picture. All numbers are parts of the picture's height:
 * x from the middle (left is minus), y from the top, size of one metre at that place.
 */
export function project(shape: Shape, point: Point): { x: number; y: number; size: number } {
  const { fov, eye, look } = VIEWS[shape];
  const ahead = unit(minus(look, eye)), right = unit(cross(ahead, [0, 1, 0])), up = cross(right, ahead), d = minus(point, eye);
  const size = 1 / (dot(d, ahead) * 2 * Math.tan((fov * Math.PI) / 360));
  return { x: dot(d, right) * size, y: 0.5 - dot(d, up) * size, size };
}
