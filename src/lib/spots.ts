// Where things stand on the picture of the village, as styles for the page (Map.astro and the celebration). All numbers are parts of the picture's height (--h).
import { KITE, project, RISE, VIEWS, type Point } from '../three/view.ts';

const n = (v: number) => String(Math.round(v * 1e4) / 1e4);
/** The spot for the tall picture (phone) and for the wide one (computer). */
export const spot = (at: (shape: 'tall' | 'wide') => Point) => { const a = project('tall', at('tall')), b = project('wide', at('wide')); return `--tx:${n(a.x)};--ty:${n(a.y)};--wx:${n(b.x)};--wy:${n(b.y)}`; };
/** The kite, its string down to the child, and its size: `f` for a new child (the kite is the one big button), `k` for a child who was here before. */
export const kite = (['tall', 'wide'] as const).flatMap((s) => (['fresh', 'known'] as const).map((who) => {
  const { kite: [x, y, z], child: hand } = VIEWS[s].spots, name = `--${s[0]}${who[0]}`, top = project(s, [x, y - KITE[who].drop, z]);
  return `${name}y:${n(top.y)};${name}s:${n(project(s, [hand[0], 0.9, hand[2]]).y - top.y)}`;
})).concat(`--fresh:${KITE.fresh.wide};--known:${KITE.known.wide};--rise:${n(RISE * project('tall', VIEWS.tall.spots.kite).size)}`).join(';');
