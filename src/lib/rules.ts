// The build rules (SPEC section 20, check 1). Each returns a list of problems. An empty list means it passed.
import { allowedForChildren, derive, parseRows, type Resource } from './resource-file.ts';
import { daysBetween, isApproved, isDate, isOpenable, watchedVideos, type LinkApproval, type Status } from './link-rules.ts';
import { EXPLORE } from './topics.ts';
import { ROLES, type SafetyApproval } from './safety.ts';
import { gujaratiLines, gujaratiOf, hasGujarati, lineApproved, type LineApproval, type RecordingApproval, type WordFile } from './words.ts';

export interface Approvals {
  links: Record<string, LinkApproval>; lines: Record<string, LineApproval>;
  safety: Record<string, SafetyApproval>;
  recordings: Record<string, RecordingApproval>;
  facts: Record<string, { confirmedBy: string; confirmedOn: string }>;
  helplines: Record<string, { calledOn: string }>;
}

/** A link must be exactly a row of sections A to O, and its facts must match that row. */
export function checkAgainstSource(list: Resource[], markdown: string): string[] {
  const rows = new Map(parseRows(markdown).map((r) => { const d = derive(r); return [d.id, d]; }));
  const out: string[] = [];
  for (const item of list) {
    const source = rows.get(item.id);
    if (!source || source.url !== item.url) { out.push(`Link is not in sections A to O of the resource file: ${item.id} ${item.url}`); continue; }
    for (const [k, v] of Object.entries(source))
      if (JSON.stringify(v) !== JSON.stringify((item as unknown as Record<string, unknown>)[k])) out.push(`"${k}" of ${item.id} does not match the resource file`);
  }
  return out;
}

export const MOST_IN_TOPIC = 6;
export function checkPlaces(list: Resource[]): string[] {
  const out: string[] = [];
  for (const r of list) for (const place of r.places) {
    if (/^stage-[0-3]$/.test(place) && r.account) out.push(`${r.id} needs an account, so it cannot be in ${place}`);
    if (place.startsWith('explore-') && !EXPLORE.includes(place.slice(8))) out.push(`${r.id}: there is no Explore topic called ${place.slice(8)}`);
    if (place !== 'parents' && !allowedForChildren(r)) out.push(`${r.id} is for ${r.audience === 'child' ? r.ageText : r.audience + 's'}, so it cannot be on the child page ${place}`);
  }
  // The owner's rule: only the best items, never the whole file.
  for (const topic of EXPLORE) {
    const n = list.filter((r) => r.places.includes(`explore-${topic}`)).length;
    if (n > MOST_IN_TOPIC) out.push(`Explore topic ${topic} has ${n} items, but at most ${MOST_IN_TOPIC} are allowed`);
  }
  return out;
}

/** A scholarship amount is shown only when a named person confirmed it on a real day. */
export const factConfirmed = (f: { confirmedBy?: string; confirmedOn?: string } | undefined) => !!f?.confirmedBy?.trim() && isDate(f.confirmedOn);

/** Lines the live site can do without: owner's tools, unconfirmed facts, names of links that are not shown, safety lessons. */
export function neededLive(key: string, shownLinks: Set<string>, approvals: Approvals): boolean {
  if (key.startsWith('desk.') || key.startsWith('test.')) return false;
  const fact = /^fact\.([^.]+)/.exec(key)?.[1];
  if (fact) return factConfirmed(approvals.facts[fact]);
  // A safety lesson without its approvals is left out, so its lines cannot be missing (src/lib/safety.ts).
  if (key.startsWith('safe.')) return false;
  const link = /^link\.(.+)\.name$/.exec(key)?.[1];
  if (link) return shownLinks.has(link);
  return true;
}

/** The name of a link is a line too. On the live site a link without an approved name stays away, so one name can never stop the whole site. */
export const nameApproved = (id: string, approvals: Approvals, words: { gu: WordFile; en: WordFile }): boolean => {
  const key = `link.${id}.name`, text = gujaratiOf(key, words.gu, words.en);
  return !text || lineApproved(text, approvals.lines[key]);
};
export function shownLinks(list: Resource[], status: Record<string, Status>, approvals: Approvals, today: string, mode: 'test' | 'live', words: { gu: WordFile; en: WordFile }): Set<string> {
  return new Set(list.filter((r) => r.places.length && isOpenable(r.url, status[r.id], today) && (mode === 'test' || (isApproved(r, approvals.links[r.id]) && nameApproved(r.id, approvals, words) && (r.kind !== 'youtube-playlist' || watchedVideos(status[r.id], approvals.links[r.id].watchedVideos).length > 0)))).map((r) => r.id));
}

export function checkLiveLines(gu: WordFile, en: WordFile, shown: Set<string>, approvals: Approvals): string[] {
  return gujaratiLines(gu, en)
    .filter(([k, text]) => neededLive(k, shown, approvals) && !lineApproved(text, approvals.lines[k]))
    .map(([k, text]) => `${approvals.lines[k]?.approvedBy ? 'Changed since approval' : 'Not approved'}: ${k} = ${text}`);
}

/** Catches typing mistakes in the owner's approvals file. Never changes it. Tomorrow is allowed, because the day begins earlier in Palana. */
export function checkApprovalsShape(a: Approvals, today: string): string[] {
  const out: string[] = [], day = (s: unknown) => isDate(s) && daysBetween(today, s) <= 1;
  for (const part of ['links', 'lines', 'safety', 'recordings', 'facts', 'helplines'] as const)
    if (typeof a[part] !== 'object' || a[part] === null) out.push(`approvals.json: "${part}" is missing`);
  for (const part of ['links', 'lines', 'safety', 'recordings'] as const) for (const [k, v] of Object.entries(a[part] ?? {})) {
    if (!day(v.approvedOn)) out.push(`approvals.json: ${part} ${k} needs a real date like 2026-12-31, not in the future`);
    if (!v.approvedBy?.trim() || v.approvedBy.length > 5) out.push(`approvals.json: ${part} ${k} needs initials only (up to 5 letters)`);
  }
  for (const [k, v] of Object.entries(a.safety ?? {})) if (!ROLES.includes(v.role)) out.push(`approvals.json: safety ${k} needs a role: ${ROLES.join(' or ')}`);
  for (const [k, v] of Object.entries(a.facts ?? {})) if (!factConfirmed(v) || !day(v.confirmedOn) || v.confirmedBy.length > 5) out.push(`approvals.json: facts ${k} needs initials (up to 5 letters) and a date like 2026-12-31`);
  for (const [k, v] of Object.entries(a.helplines ?? {})) if (!day(v.calledOn)) out.push(`approvals.json: helplines ${k} needs a real date like 2026-12-31, not in the future`);
  return out;
}

/** No Gujarati typed straight into code. Every word must go through the word files and approval. */
export function checkCodeForWords(files: { name: string; text: string }[]): string[] {
  return files.filter((f) => hasGujarati(f.text)).map((f) => `Gujarati words outside the two word files: ${f.name}`);
}

export interface Credit { id: string; title: string; maker: string; licence: string; address: string; licenceFile: string }
/** Everything we took from others needs its maker, its licence and its address. The address is plain text, never a link. */
export function checkCredits(list: Credit[], words: WordFile, there: (file: string) => boolean): string[] {
  return list.flatMap((c) => [
    ...(['title', 'maker', 'licence', 'address', 'licenceFile'] as const).filter((k) => !c[k]?.trim()).map((k) => `credits.json: ${c.id} has no ${k}`),
    ...(/\/\/|^www\./.test(c.address ?? '') ? [`credits.json: the address of ${c.id} must be plain text, like example.org`] : []),
    ...(c.licenceFile && !there(c.licenceFile) ? [`credits.json: the licence of ${c.id} is not in ${c.licenceFile}`] : []),
    ...['what', 'changed'].filter((k) => !words[`credit.${c.id}.${k}`]).map((k) => `No words for credit.${c.id}.${k}`),
  ]);
}
