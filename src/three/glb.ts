// Reads the village's own 3D files (scripts/models/kit.py writes them): points, colours, places in a picture, triangles.
// Three.js has a reader for every 3D file there is. Ours is a hundred times smaller, and it never asks for another address.
import { BufferAttribute, BufferGeometry } from 'three';

interface Accessor { bufferView: number; componentType: 5120 | 5122 | 5123 | 5125 | 5126; count: number; type: 'SCALAR' | 'VEC2' | 'VEC3' | 'VEC4'; normalized?: boolean }
interface Gltf {
  nodes: { name: string; mesh: number; scale?: number[]; translation?: [number, number, number] }[]; accessors: Accessor[]; bufferViews: { byteOffset: number; byteLength: number; byteStride?: number }[];
  meshes: { primitives: { mode?: number; indices?: number; attributes: Partial<Record<'POSITION' | 'NORMAL' | 'COLOR_0' | 'TEXCOORD_0', number>> }[] }[];
}
/** Where one plant stands: five numbers each time. x, y, z, turn (0 to 1 is once round), size. */
export interface Parts { meshes: Record<string, BufferGeometry>; places: Record<string, Float32Array>; /** Where a part turns: a tail at its root, a wheel at its middle. */ at: Record<string, [x: number, y: number, z: number]> }

const KIND = { 5120: Int8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array } as const;
const WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as const;
/** Colours of light to colours of the screen. Done once here, so the phone need not do it for every dot of every picture. */
const screen = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function read(file: ArrayBuffer): Parts {
  const head = new DataView(file);
  if (file.byteLength < 28 || head.getUint32(0, true) !== 0x46546c67 || head.getUint32(8, true) !== file.byteLength) throw new Error('This is no whole 3D file');
  const size = head.getUint32(12, true), g = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, size))) as Gltf, start = 28 + size;
  const list = (i: number): { a: InstanceType<(typeof KIND)[keyof typeof KIND]>; w: number; count: number } => {
    const { bufferView, componentType, count, type } = g.accessors[i]!, v = g.bufferViews[bufferView]!, Kind = KIND[componentType], w = WIDE[type], step = (v.byteStride ?? w * Kind.BYTES_PER_ELEMENT) / Kind.BYTES_PER_ELEMENT;
    const from = new Kind(file, start + v.byteOffset, v.byteLength / Kind.BYTES_PER_ELEMENT);
    if (step === w) return { a: from, w, count };
    const a = new Kind(count * w); for (let k = 0; k < count; k++) for (let j = 0; j < w; j++) a[k * w + j] = from[k * step + j]!;
    return { a, w, count };
  };
  const out: Parts = { meshes: {}, places: {}, at: {} };
  for (const { name, mesh, scale, translation } of g.nodes) {
    const { mode, indices, attributes: { POSITION, NORMAL, COLOR_0, TEXCOORD_0 } } = g.meshes[mesh]!.primitives[0]!, p = list(POSITION!);
    if (mode === 0) {
      const uv = list(TEXCOORD_0!), a = new Float32Array(p.count * 5);
      for (let k = 0; k < p.count; k++) a.set([p.a[k * 3]!, p.a[k * 3 + 1]!, p.a[k * 3 + 2]!, uv.a[k * 2]!, uv.a[k * 2 + 1]!], k * 5);
      out.places[name.replace('at.', '')] = a; continue;
    }
    const geometry = new BufferGeometry(), s = scale?.[0] ?? 1;
    geometry.setAttribute('position', new BufferAttribute(Float32Array.from(p.a, (v) => v * s), 3));
    geometry.setIndex(new BufferAttribute(list(indices!).a, 1));
    if (COLOR_0 !== undefined) {
      const c = list(COLOR_0).a, b = new Uint8Array(c.length); // the 4th number is the wind (village) or the shine (lessons) and stays as it is
      for (let k = 0; k < c.length; k++) b[k] = Math.round(255 * (k % 4 === 3 ? c[k]! / 65535 : screen(c[k]! / 65535)));
      geometry.setAttribute('color', new BufferAttribute(b, 4, true));
    }
    if (NORMAL !== undefined) geometry.setAttribute('normal', new BufferAttribute(list(NORMAL).a, 3, true));
    if (TEXCOORD_0 !== undefined) geometry.setAttribute('uv', new BufferAttribute(list(TEXCOORD_0).a, 2, true));
    out.meshes[name] = geometry; out.at[name] = translation ?? [0, 0, 0];
  }
  return out;
}
