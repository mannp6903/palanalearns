// Reads the owner's approvals. No tool ever writes them.
import { readFileSync } from 'node:fs';
import { factConfirmed, type Approvals } from './rules.ts';
import { lineApproved } from './words.ts';

/** Things the site can do without. If their approval is taken back, they go, also from an older version. */
const OPTIONAL_LINE = /^safe\.|^link\..+\.name$/;
/**
 * For an older version that is published again, because the newest one cannot be built (SPEC section 18b).
 * It keeps only what the owner still approves today, exactly the same. This can take things away, and never adds one.
 * The other lines stay as they were: without them there would be no site at all.
 */
export function stillApproved(old: Approvals, newest: Partial<Approvals>): Approvals {
  const both = <T>(a: Record<string, T> | undefined, b: Record<string, T> | undefined, same: (x: T, y: T) => T | false): Record<string, T> =>
    Object.fromEntries(Object.entries(a ?? {}).flatMap(([k, x]) => { const y = b?.[k], keep = y ? same(x, y) : false; return keep ? [[k, keep]] : []; }));
  return {
    ...old,
    links: both(old.links, newest.links, (x, y) => !!y.approvedBy?.trim() && y.approvedUrl === x.approvedUrl && { ...x, watchedOn: y.watchedOn, watchedVideos: x.watchedVideos?.filter((v) => y.watchedVideos?.includes(v)) }),
    lines: Object.fromEntries(Object.entries(old.lines ?? {}).filter(([k, x]) => !OPTIONAL_LINE.test(k) || lineApproved(x.approvedText, newest.lines?.[k]))),
    safety: both(old.safety, newest.safety, (x, y) => !!y.approvedBy?.trim() && y.role === x.role && y.approvedVersion === x.approvedVersion && x),
    recordings: both(old.recordings, newest.recordings, (x, y) => lineApproved(x.approvedText, y) && y.approvedFile === x.approvedFile && x),
    facts: both(old.facts, newest.facts, (x, y) => factConfirmed(y) && x),
  };
}
/** PALANA_NEWEST_APPROVALS is set only by scripts/build-or-last-good.sh. */
export function readApprovals(file = process.env.PALANA_APPROVALS ?? 'src/data/approvals.json'): Approvals {
  const mine = JSON.parse(readFileSync(file, 'utf8')) as Approvals, newest = process.env.PALANA_NEWEST_APPROVALS;
  if (!newest) return mine;
  let now: Partial<Approvals> = {};
  // A comma can get lost when the owner edits the file by hand. Then nobody knows what is still approved, so nothing optional is shown.
  try { now = JSON.parse(readFileSync(newest, 'utf8')) as Partial<Approvals>; } catch { console.log('::error::src/data/approvals.json cannot be read. Links, safety lessons, videos, recordings and facts are hidden until it is repaired.'); }
  return stillApproved(mine, now);
}
