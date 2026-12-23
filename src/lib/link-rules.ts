// When may a link be shown? (SPEC section 12) Pure functions, used by the build, the phone and the checker.

export type Result = 'ok' | 'moved' | 'changed' | 'dead' | 'not-opened' | 'could-not-check';
export interface Status {
  checkedUrl: string; lastOpened: string | null; openedBy: 'file' | 'auto' | 'palana' | null;
  lastTried: string | null; result: Result | null; title: string | null; note: string;
  /** For playlists: the id of each video in order, written by the link checker. '' means that video is gone. */
  videos?: string[];
}
export interface LinkApproval { approvedBy: string; approvedOn: string; approvedUrl: string; watchedOn?: string; watchedVideos?: string[] }

export const MAX_DAYS = 35;
const BAD: (Result | null)[] = ['moved', 'changed', 'dead', 'not-opened'];
const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** What the owner's approval stores for one watched video: its number and its id, so a swapped video is not approved. */
export const videoMark = (n: number, id: string) => `${n}:${id}`;
/** The videos of a playlist that still exist and that a person watched. Only these are shown on the live site. */
export const watchedVideos = (s: Status | undefined, watched: string[] | undefined): { n: number; id: string }[] =>
  (s?.videos ?? []).map((id, i) => ({ n: i + 1, id })).filter((v) => v.id && watched?.includes(videoMark(v.n, v.id)));

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
/** The later of two dates, so a phone clock set back cannot keep an old link alive. */
export const laterDate = (a: string, b: string) => (a > b ? a : b);

export function isFresh(lastOpened: string | null, today: string): boolean {
  if (!isDate(lastOpened)) return false;
  const d = daysBetween(lastOpened, today);
  return d >= 0 && d <= MAX_DAYS;
}

/** Points 2 and 3: opened in the last 35 days at this exact address, and not marked bad. */
export function isOpenable(url: string, status: Status | undefined, today: string): boolean {
  return !!status && status.checkedUrl === url && !BAD.includes(status.result) && isFresh(status.lastOpened, today);
}

/** Point 4: the owner approved this exact address. Videos must also have been watched. */
export function isApproved(link: { url: string; kind: string }, approval: LinkApproval | undefined): boolean {
  if (!approval || !approval.approvedBy?.trim() || !isDate(approval.approvedOn) || approval.approvedUrl !== link.url) return false;
  if (link.kind.startsWith('youtube') && !isDate(approval.watchedOn)) return false;
  if (link.kind === 'youtube-playlist' && !approval.watchedVideos?.length) return false;
  return true;
}

/**
 * Put a new check result into the saved status.
 * "Could not check" never counts as OK and never clears a bad mark.
 * Not opened: only the helper clears it. Changed: only a new owner approval clears it (see clearChanged).
 */
export function applyCheck(old: Status, check: { result: Result; title?: string | null; note?: string; by: 'auto' | 'palana' }, today: string, openFromIndia = false): Status {
  // A check from abroad may be wrong about India-only sites, good or bad, so only the helper can say what happened.
  const abroad = openFromIndia && check.by === 'auto';
  const result = abroad ? 'could-not-check' : check.result;
  const next: Status = { ...old, lastTried: today, note: abroad && check.result === 'ok' ? 'It answers from abroad, but only a person in India can say that it opens' : check.note ?? '' };
  if (result === 'could-not-check') return { ...next, result: BAD.includes(old.result) ? old.result : 'could-not-check' };
  if (result !== 'ok') return { ...next, result };
  if (old.result === 'changed') return { ...next, result: 'changed' };
  if (old.result === 'not-opened' && check.by !== 'palana') return { ...next, result: 'not-opened' };
  if (check.by === 'auto' && check.title && old.title && titleChanged(old.title, check.title))
    return { ...next, result: 'changed', note: `Title is now: ${check.title}` };
  return { ...next, result: 'ok', lastOpened: today, openedBy: check.by, title: old.title ?? check.title ?? null };
}

/** After the owner looked at a changed page and approved it again, the new title becomes the saved one. */
export function clearChanged(old: Status, newTitle: string | null, approvedOn: string): Status {
  if (old.result !== 'changed' || !old.lastTried || approvedOn < old.lastTried) return old;
  return { ...old, result: 'ok', title: newTitle, note: '' };
}

const words = (s: string) => new Set((s.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) ?? []));
/** True when the new title shares no main word with the saved one. */
export function titleChanged(before: string, after: string): boolean {
  const a = words(before), b = words(after);
  if (!a.size || !b.size) return false;
  return ![...a].some((w) => b.has(w));
}
