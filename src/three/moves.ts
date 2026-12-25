// What each model does by itself and after a tap: the crocodile snaps, the robot waves, coins fall on the paper bridge.
import type { Object3D } from 'three';

export const once = (q: number) => (q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0);
export const smooth = (q: number) => { const t = Math.min(1, Math.max(0, q)); return t * t * (3 - 2 * t); };
export type Body = Record<string, Object3D>;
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
/** Moves a model for this moment. `tap`: seconds since the child tapped it. */
export const move = (name: string, parts: Body, t: number, tap: number, all: Object3D) => (MOVES[DOES[name] ?? name] ?? MOVES.hop!)(parts, t, tap, all);
/** These play their small scene once when they come, because it is what the card tells. */
export const PLAYS = new Set(['bowl', 'bridge']);
