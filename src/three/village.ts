// The 3D village behind the map buttons on Home. Everything is drawn by code: no model files, no pictures to download.
// Only loaded when the phone can do it easily (src/client/village.ts). Limits: SPEC section 18.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry,
  Group, HemisphereLight, IcosahedronGeometry, Matrix4, Mesh, MeshLambertMaterial, PerspectiveCamera, Scene, Shape, Vector3, WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const INK = '#14274A', PINK = '#C4125F', MARIGOLD = '#FFB81C', FIELD = '#1E7B45', LEAF = '#4BAE62', LAKE = '#0B6E82', WATER = '#55B9DA', BROWN = '#8A5A34', CREAM = '#FFE9C2', WHITE = '#FFFFFF', GRASS = '#7CC878', ROAD = '#5E6B7A', RED = '#E4473B', GREY = '#8FA3B5', SHADE = '#5CB061';
type At = { x?: number; y?: number; z?: number; turn?: number; tilt?: number; size?: [number, number, number] | number };

/** Collects simple coloured shapes and makes one single mesh of them, so the phone draws them all at once. */
class Pile {
  private parts: BufferGeometry[] = [];
  add(shape: BufferGeometry, colour: string, { x = 0, y = 0, z = 0, turn = 0, tilt = 0, size = 1 }: At = {}): this {
    const g = shape.index ? shape.toNonIndexed() : shape;
    const [sx, sy, sz] = typeof size === 'number' ? [size, size, size] : size;
    g.applyMatrix4(new Matrix4().makeScale(sx, sy, sz));
    g.applyMatrix4(new Matrix4().makeRotationZ(tilt)); g.applyMatrix4(new Matrix4().makeRotationY(turn)); g.applyMatrix4(new Matrix4().makeTranslation(x, y, z));
    const c = new Color(colour), n = g.attributes.position.count, colours = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colours.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new BufferAttribute(colours, 3));
    g.deleteAttribute('uv'); g.computeVertexNormals();
    this.parts.push(g);
    return this;
  }
  box(w: number, h: number, d: number, colour: string, at: At) { return this.add(new BoxGeometry(w, h, d), colour, { ...at, y: (at.y ?? 0) + h / 2 }); }
  ball(r: number, colour: string, at: At) { return this.add(new IcosahedronGeometry(r, 1), colour, at); }
  flat(r: number, colour: string, at: At) { const g = new CircleGeometry(r, 28); g.rotateX(-Math.PI / 2); return this.add(g, colour, at); }
  roof(w: number, h: number, d: number, colour: string, at: At) {
    const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
    return this.add(g, colour, at);
  }
  tree(x: number, z: number, s = 1) {
    this.flat(1.5 * s, SHADE, { x: x + 0.3 * s, y: 0.03, z: z + 0.2 * s });
    this.add(new CylinderGeometry(0.2 * s, 0.3 * s, 1.8 * s, 6), BROWN, { x, y: 0.9 * s, z });
    this.ball(1.05 * s, FIELD, { x: x - 0.7 * s, y: 2.3 * s, z }).ball(1.05 * s, FIELD, { x: x + 0.7 * s, y: 2.4 * s, z: z - 0.2 * s });
    return this.ball(1.15 * s, LEAF, { x, y: 3.1 * s, z: z + 0.2 * s });
  }
  mesh(): Mesh { return new Mesh(mergeGeometries(this.parts), new MeshLambertMaterial({ vertexColors: true, flatShading: true })); }
}

// Each place is about 8 wide, stands on the ground and looks at the child.
const school = () => {
  const p = new Pile().flat(4.6, SHADE, { x: 0.3, y: 0.02, size: [1, 1, 0.5] }).box(7.4, 2.5, 2.8, CREAM, {});
  p.box(8, 0.35, 3.4, LAKE, { y: 2.5 }).box(7, 0.35, 2.7, LAKE, { y: 2.85 }).box(2.4, 1.1, 0.5, CREAM, { y: 2.6, z: 1.3 }).roof(3.2, 1.3, 1, PINK, { y: 3.7, z: 1.3 });
  p.add(new CylinderGeometry(0.42, 0.42, 0.12, 14).rotateX(Math.PI / 2), WHITE, { y: 3.25, z: 1.6 }).box(1.1, 1.8, 0.1, BROWN, { z: 1.45 });
  for (const x of [-2.9, -1.6, 1.6, 2.9]) p.box(0.85, 0.9, 0.1, LAKE, { x, y: 1, z: 1.42 }).box(0.08, 0.9, 0.12, WHITE, { x, y: 1, z: 1.43 });
  return p.tree(4.3, 0.6, 0.62).mesh();
};
const home = () => {
  const p = new Pile().flat(3.4, SHADE, { x: 0.3, y: 0.02, size: [1, 1, 0.6] }).box(4.6, 2.3, 3, CREAM, {}).roof(6, 2.1, 3.8, PINK, { y: 2.3 });
  p.box(1, 1.7, 0.1, BROWN, { z: 1.55 }).box(1.6, 0.18, 0.8, GREY, { z: 1.9 });
  for (const x of [-1.5, 1.5]) p.box(0.85, 0.85, 0.1, LAKE, { x, y: 1, z: 1.52 }).box(0.08, 0.85, 0.12, WHITE, { x, y: 1, z: 1.53 });
  p.ball(0.5, LEAF, { x: 2.8, y: 0.4, z: 1.5 }).ball(0.4, FIELD, { x: 3.4, y: 0.3, z: 1.2 });
  // Water pots by the door
  for (const [x, z] of [[-1.9, 2.1], [-2.5, 1.9]]) p.ball(0.3, '#C9763B', { x, y: 0.28, z }).add(new CylinderGeometry(0.16, 0.2, 0.2, 8), '#C9763B', { x, y: 0.6, z });
  return p.tree(-3.4, -0.6, 0.95).mesh();
};
const lake = () => {
  const p = new Pile().flat(3.5, '#DCC98F', { x: 0.6, y: 0.02, z: 0.5, size: [1, 1, 0.55] }).flat(3.2, WATER, { x: 0.6, y: 0.05, z: 0.5, size: [1, 1, 0.52] });
  p.tree(-3.2, -0.6, 1.35);
  p.box(2.2, 1.4, 1.5, WHITE, { x: 2.4, z: -2.3 }).roof(2.9, 0.9, 2, LAKE, { x: 2.4, y: 1.4, z: -2.3 }).box(0.6, 1, 0.1, GREY, { x: 2.4, z: -1.52 });
  for (const x of [0.6, 1]) p.add(new CylinderGeometry(0.17, 0.2, 0.55, 8), '#CFDCE6', { x, y: 0.28, z: -1.7 });
  p.flat(0.32, FIELD, { x: 2.2, y: 0.08, z: 0.9 }).add(new ConeGeometry(0.2, 0.36, 6), '#F08CB4', { x: 2.2, y: 0.24, z: 0.9 });
  // A buffalo by the water
  p.box(1, 0.6, 0.5, INK, { x: -1.6, y: 0.4, z: 2 }).box(0.42, 0.42, 0.36, INK, { x: -0.95, y: 0.72, z: 2 });
  for (const [x, z] of [[-2, 1.85], [-2, 2.15], [-1.25, 1.85], [-1.25, 2.15]]) p.box(0.14, 0.42, 0.14, INK, { x, z });
  for (const z of [1.8, 2.2]) p.box(0.1, 0.1, 0.34, '#CFDCE6', { x: -1, y: 1.1, z });
  return p.mesh();
};
const stand = () => {
  const p = new Pile().box(3.6, 0.16, 1.7, PINK, { x: -2.4, y: 2.2, z: -0.5 });
  for (const x of [-4, -0.8]) p.box(0.14, 2.2, 0.14, INK, { x, z: -1.1 });
  return p.box(2.6, 0.14, 0.6, BROWN, { x: -2.4, y: 0.62, z: -0.9 }).box(0.16, 0.62, 0.5, BROWN, { x: -3.4, z: -0.9 }).box(0.16, 0.62, 0.5, BROWN, { x: -1.4, z: -0.9 }).mesh();
};
const bus = () => {
  const p = new Pile().box(4.4, 1.9, 1.7, RED, { y: 0.35 }).box(4.44, 0.22, 1.74, WHITE, { y: 1 }).box(4.2, 0.14, 1.5, '#F08C80', { y: 2.25 });
  for (const x of [-1.5, -0.6, 0.3, 1.2]) p.box(0.7, 0.62, 0.06, '#D7F0FA', { x, y: 1.4, z: 0.86 });
  p.box(0.06, 0.8, 1.3, '#D7F0FA', { x: 2.21, y: 1.25 }).box(0.08, 0.16, 0.3, MARIGOLD, { x: 2.22, y: 0.6, z: 0.5 });
  for (const x of [-1.4, 1.4]) p.add(new CylinderGeometry(0.42, 0.42, 1.8, 12).rotateX(Math.PI / 2), INK, { x, y: 0.42 }).add(new CylinderGeometry(0.18, 0.18, 1.86, 8).rotateX(Math.PI / 2), '#CFDCE6', { x, y: 0.42 });
  return p.mesh();
};
const duck = () => new Pile().ball(0.34, WHITE, { size: [1.25, 0.8, 0.9] }).ball(0.2, WHITE, { x: 0.36, y: 0.34 }).add(new ConeGeometry(0.08, 0.2, 5).rotateZ(-Math.PI / 2), MARIGOLD, { x: 0.62, y: 0.32 }).mesh();
/** The land: grass, a round open field for the child and the kite, fields in rows, hills, and trees at the sides. */
const land = () => {
  const p = new Pile().add(new BoxGeometry(110, 0.1, 58), '#6DBB6B', { y: -0.05, z: 7 });
  p.flat(4.2, GRASS, { y: 0.02, z: 1.6, size: [1.5, 1, 0.8] });
  p.add(new IcosahedronGeometry(1, 2), '#A9D8A2', { x: -13, y: -1, z: -22, size: [14, 3.9, 3] }).add(new IcosahedronGeometry(1, 2), '#8FCB8B', { x: 12, y: -1, z: -22, size: [15, 3.4, 3] }).add(new IcosahedronGeometry(1, 2), '#9BD195', { x: 0, y: -1.2, z: -23, size: [10, 4, 3] });
  for (let i = 0; i < 7; i++) p.box(13, 0.22, 0.5, i % 2 ? LEAF : '#A7C957', { x: 9.5, z: -18 + i * 1.15, turn: 0.05 });
  for (const [x, z, s] of [[-15, -14, 0.8], [-9.5, -17, 0.7], [-4, -16, 0.8], [0.5, -18, 0.6], [16, -9, 0.8], [-13, -1, 0.7], [12.5, 0.5, 0.7]]) p.tree(x, z, s);
  return p.mesh();
};

export interface Place { id: 'home' | 'school' | 'lake' | 'bus'; box: DOMRect }
export interface Village { triangles: number; draw(now: number): void; resize(places: Place[], frame: DOMRect): void; stop(): void }

export function village(canvas: HTMLCanvasElement): Village {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene(), camera = new PerspectiveCamera(46, 1, 4, 90);
  const eye = new Vector3(0, 13.5, 20), look = new Vector3(0, 0, 0.5);
  const aim = (x: number) => { camera.position.set(x, eye.y, eye.z); camera.lookAt(look); };
  scene.add(new HemisphereLight('#FFFFFF', '#A9D8A2', 2.1));
  const sun = new DirectionalLight('#FFF3D6', 2); sun.position.set(-8, 16, 12); scene.add(sun);

  const road = new Pile().box(60, 0.05, 2.4, ROAD, {}); for (let i = 0; i < 9; i++) road.box(1.3, 0.02, 0.18, WHITE, { x: -29 + i * 2.6, y: 0.05 });
  const busMesh = bus(), duckMesh = duck(), roadMesh = road.mesh();
  const groups = { school: new Group().add(school()), home: new Group().add(home()), lake: new Group().add(lake(), duckMesh), bus: new Group().add(stand(), busMesh, roadMesh) };
  busMesh.position.set(1.9, 0.05, 1.3); roadMesh.position.set(25, 0, 1.4); roadMesh.scale.x = 1;
  scene.add(land(), ...Object.values(groups));
  // How wide each place is drawn, to make it as wide as its button.
  const LIFT = { school: 0.2, home: 0.3, lake: 0.52, bus: 0.42 };
  const wide = { school: 9, home: 8.2, lake: 8.4, bus: 9.2 };

  const spot = new Vector3();
  /** Where a point of the picture lies on the ground. */
  const ground = (x: number, y: number) => { spot.set(x, y, 0.5).unproject(camera).sub(camera.position); return spot.multiplyScalar(-camera.position.y / spot.y).add(camera.position).clone(); };
  const resize = (places: Place[], frame: DOMRect) => {
    renderer.setSize(frame.width, frame.height, false);
    camera.aspect = frame.width / frame.height; camera.updateProjectionMatrix(); aim(0); camera.updateMatrixWorld();
    const nx = (x: number) => ((x - frame.left) / frame.width) * 2 - 1, ny = (y: number) => 1 - ((y - frame.top) / frame.height) * 2;
    for (const { id, box } of places) {
      const y = ny(box.bottom - box.height * LIFT[id]), at = ground(nx(box.left + box.width / 2), y);
      const width = ground(nx(box.right), y).x - ground(nx(box.left), y).x;
      groups[id].position.copy(at); groups[id].scale.setScalar(width / wide[id]);
      // Turned a little towards the child, so the front can be seen.
      groups[id].rotation.y = id === 'bus' ? 0 : -at.x * 0.02;
    }
  };
  const draw = (now: number) => {
    const t = now / 1000;
    aim(Math.sin(t * 0.45) * 0.7);
    duckMesh.position.set(0.6 + Math.cos(t * 0.5) * 1.7, 0.2, 0.5 + Math.sin(t * 0.5) * 0.7); duckMesh.rotation.y = -t * 0.5 - Math.PI / 2;
    busMesh.position.y = 0.05 + Math.abs(Math.sin(t * 5)) * 0.03;
    renderer.render(scene, camera);
  };
  const stop = () => { scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshLambertMaterial).dispose(); } }); renderer.dispose(); };
  return { get triangles() { return renderer.info.render.triangles; }, draw, resize, stop };
}
