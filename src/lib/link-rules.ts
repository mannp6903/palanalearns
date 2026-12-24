// When may a link be shown? (SPEC section 12) Pure functions, used by the build, the phone and the checker.

export type Result = 'ok' | 'moved' | 'changed' | 'dead' | 'not-opened' | 'could-not-check';
export interface Status {
  checkedUrl: string; lastOpened: string | null; openedBy: 'file' | 'auto' | 'palana' | null;
  lastTried: string | null; result: Result | null; title: string | null; note: string;
  /** For playlists: the id of each video in order, written by the link checker. '' means that video is gone. */
  videos?: string[];
  /** Every bad mark that still counts, with the day it was put there. One bad mark never replaces another. */
  bad?: Partial<Record<Bad, string>>;
  /** For a changed page: the name it has now. The owner must approve exactly this name. */
  newTitle?: string;
}
export interface LinkApproval { approvedBy: string; approvedOn: string; approvedUrl: string; approvedTitle?: string; watchedOn?: string; watchedVideos?: string[] }

export const MAX_DAYS = 35;
/** The most serious first. This one is shown as the result. */
const BAD = ['changed', 'dead', 'moved', 'not-opened'] as const;
export type Bad = (typeof BAD)[number];
const isBad = (r: unknown): r is Bad => (BAD as readonly unknown[]).includes(r);
export const badMarks = (s: Status): Partial<Record<Bad, string>> => s.bad ?? (isBad(s.result) ? { [s.result]: s.lastTried ?? '' } : {});
/** A day that is really in the calendar, written like 2026-12-31. */
export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/** What the owner's approval stores for one watched video: its number and its id, so a swapped video is not approved. */
export const videoMark = (n: number, id: string) => `${n}:${id}`;
/** The videos of a playlist that still exist and that a person watched. Only these are shown on the live site. */
export const watchedVideos = (s: Status | undefined, watched: string[] | undefined): { n: number; id: string }[] =>
  (s?.videos ?? []).map((id, i) => ({ n: i + 1, id })).filter((v) => v.id && watched?.includes(videoMark(v.n, v.id)));

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
const two = (n: number) => String(n).padStart(2, '0');
/** Today on this phone, always written the same way, whatever language the phone uses. */
export const localDay = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
/** The later of two dates, so a phone clock set back cannot keep an old link alive. */
export const laterDate = (a: string, b: string) => (a > b ? a : b);

export function isFresh(lastOpened: string | null, today: string): boolean {
  if (!isDate(lastOpened)) return false;
  const d = daysBetween(lastOpened, today);
  return d >= 0 && d <= MAX_DAYS;
}

/** Points 2 and 3: opened in the last 35 days at this exact address, and not marked bad. */
export function isOpenable(url: string, status: Status | undefined, today: string): boolean {
  return !!status && status.checkedUrl === url && !isBad(status.result) && !Object.keys(badMarks(status)).length && isFresh(status.lastOpened, today);
}

/** Shown now, but hidden in the next days if nobody opens it again. The number of days that are left, or null. */
export function daysLeft(url: string, status: Status | undefined, today: string): number | null {
  return isOpenable(url, status, today) ? MAX_DAYS - daysBetween(status!.lastOpened!, today) : null;
}

/** Point 4: the owner approved this exact address. Videos must also have been watched. */
export function isApproved(link: { url: string; kind: string }, approval: LinkApproval | undefined): boolean {
  if (!approval || !approval.approvedBy?.trim() || !isDate(approval.approvedOn) || approval.approvedUrl !== link.url) return false;
  if (link.kind.startsWith('youtube') && !isDate(approval.watchedOn)) return false;
  if (link.kind === 'youtube-playlist' && !approval.watchedVideos?.length) return false;
  return true;
}

/**
 * Put a new check result into the saved status. Each bad mark waits for the right thing to clear it (SPEC section 12):
 * - "could not check" never counts as OK and never clears anything
 * - moved: only a later automatic opening of the same address
 * - dead: a later automatic opening, or the helper on a later day
 * - not opened: only the helper
 * - changed: only the owner, by approving the new name (see clearChanged)
 */
export function applyCheck(old: Status, check: { result: Result; title?: string | null; note?: string; by: 'auto' | 'palana' }, day: string, openFromIndia = false): Status {
  // A check from abroad may be wrong about India-only sites, good or bad, so only the helper can say what happened.
  const abroad = openFromIndia && check.by === 'auto';
  const result = abroad ? 'could-not-check' : check.result;
  const bad = { ...badMarks(old) };
  const next: Status = { ...old, lastTried: laterDate(day, old.lastTried ?? ''), note: abroad && check.result === 'ok' ? 'It answers from abroad, but only a person in India can say that it opens' : check.note ?? '' };
  // An old message from the helper says nothing about what happened after it.
  if (check.by === 'palana' && result !== 'ok' && old.lastOpened && day < old.lastOpened) return old;
  if (isBad(result)) bad[result] = day;
  else if (result === 'ok') {
    if (check.by === 'auto') { delete bad.dead; delete bad.moved; }
    else { if (bad.dead !== undefined && day > bad.dead) delete bad.dead; if (bad['not-opened'] !== undefined && day >= bad['not-opened']) delete bad['not-opened']; }
    if (check.by === 'auto' && check.title && (bad.changed !== undefined || titleChanged(old.title, check.title))) {
      bad.changed ??= day; next.newTitle = check.title; next.note = `Title is now: ${check.title}`;
    }
  }
  const worst = BAD.find((b) => bad[b] !== undefined);
  delete next.bad; if (worst) next.bad = bad;
  if (worst) return { ...next, result: worst };
  if (result !== 'ok') return { ...next, result: 'could-not-check' };
  if (old.lastOpened && day < old.lastOpened) return { ...next, result: old.result };
  return { ...next, result: 'ok', lastOpened: day, openedBy: check.by, title: old.title ?? check.title ?? null };
}

/** Only an approval of the changed page's new name clears "changed". Then that name becomes the saved one. */
export function clearChanged(old: Status, approval: LinkApproval | undefined): Status {
  const { changed, ...others } = badMarks(old);
  const rest: Partial<Record<Bad, string>> = others;
  if (changed === undefined || !old.newTitle || approval?.approvedUrl !== old.checkedUrl || approval.approvedTitle !== old.newTitle) return old;
  const { bad: _bad, newTitle, ...keep } = old;
  const worst = BAD.find((b) => rest[b] !== undefined);
  return { ...keep, ...(worst ? { bad: rest } : {}), result: worst ?? 'could-not-check', title: newTitle, note: '' };
}

/** For the last good version of the site: a link that the owner took out is hidden there too. */
export function hideRemoved(status: Record<string, Status>, rows: { id: string; url: string }[]): Record<string, Status> {
  return Object.fromEntries(Object.entries(status).map(([id, s]) => [id, rows.some((r) => r.id === id && r.url === s.checkedUrl) ? s : { ...s, result: 'dead' as const, note: 'Taken out by the owner' }]));
}

// Words that say nothing about whose page it is.
const SMALL = new Set('the and for with your our you are from this that all new now not get how can has its home page homepage welcome website web site official online free best real learn india www com org net'.split(' '));
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) ?? []);
const STRANGE = /casino|betting|\bbet\b|poker|jackpot|\bslots?\b|gambl|porn|\bxxx\b|\bsex|escort|viagra/i;
/** True when the new title shares no main word with the saved one, or when it is about things that never belong here. */
export function titleChanged(before: string | null, after: string): boolean {
  if (STRANGE.test(after) && !STRANGE.test(before ?? '')) return true;
  if (!before) return false;
  const a = words(before), b = words(after), main = [...a].filter((w) => !SMALL.has(w));
  if (!a.size || !b.size) return false;
  return !(main.length ? main : [...a]).some((w) => b.has(w));
}
