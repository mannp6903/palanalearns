// Reads the tables in docs/palana-resources.md (sections A to O).
// That file is the only source for links. Everything about a link is worked out from its row here,
// so the build can compare our data file with the owner's file and stop if they differ.

export interface Row {
  section: string; name: string; url: string; what: string; ageText: string;
  language: string; account: string; data: string; reuse: string; note: string;
}

export type Kind = 'site' | 'app' | 'youtube-video' | 'youtube-playlist' | 'youtube-channel';
export type Audience = 'child' | 'teacher' | 'helper' | 'parent';

/** Facts that follow from a row of the owner's file. */
export interface Derived {
  id: string; section: string; sourceName: string; url: string;
  ageText: string; ageMin: number | null; ageMax: number | null; stdMin: number | null; stdMax: number | null;
  audience: Audience; withAdult: boolean; languages: string[]; account: boolean;
  data: 'OFF' | 'LD' | 'ON'; reuse: string; openFromIndia: boolean; kind: Kind; sourceNote: string;
}

/** A row plus our own choices: where it is shown and which words it uses. */
export interface Resource extends Derived { places: string[]; nameKey: string | null; warningKeys: string[] }

export function parseRows(markdown: string): Row[] {
  const rows: Row[] = [];
  let section: string | null = null;
  for (const line of markdown.split('\n')) {
    const heading = /^## (.*)/.exec(line);
    if (heading) section = /^([A-O])\. /.exec(heading[1])?.[1] ?? null;
    if (!section || !line.startsWith('|') || !/https?:\/\//.test(line)) continue;
    const c = line.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
    if (c.length !== 9) throw new Error(`Row with ${c.length} columns instead of 9: ${line}`);
    rows.push({ section, name: c[0], url: c[1], what: c[2], ageText: c[3], language: c[4], account: c[5], data: c[6], reuse: c[7], note: c[8] });
  }
  return rows;
}

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function kindOf(url: string): Kind {
  const u = new URL(url);
  if (u.hostname === 'play.google.com') return 'app';
  if (u.hostname.endsWith('youtube.com')) {
    if (u.pathname === '/watch') return 'youtube-video';
    if (u.pathname === '/playlist') return 'youtube-playlist';
    return 'youtube-channel';
  }
  return 'site';
}

function range(text: string): { min: number | null; max: number | null } {
  const nums = [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));
  if (!nums.length) return { min: null, max: null };
  const open = /\d\+/.test(text) || /^After/.test(text);
  return { min: Math.min(...nums), max: open ? null : Math.max(...nums) };
}

export function derive(row: Row): Derived {
  const t = row.ageText;
  const school = /\b(Std|Class)\b/.test(t);
  const r = range(t);
  let audience: Audience = 'child';
  if (t === 'Teachers') audience = 'teacher';
  else if (t === 'Helpers') audience = 'helper';
  else if (t === 'Parents' || /for parents and helpers/i.test(row.note) || /after leaving school/i.test(row.what)) audience = 'parent';
  if (!['Y', 'N'].includes(row.account)) throw new Error(`Account must be Y or N: ${row.name}`);
  if (!['OFF', 'LD', 'ON'].includes(row.data)) throw new Error(`Data must be OFF, LD or ON: ${row.name}`);
  return {
    id: slug(row.name), section: row.section, sourceName: row.name, url: row.url, ageText: t,
    ageMin: school ? null : r.min, ageMax: school ? null : r.max,
    stdMin: school ? r.min : null, stdMax: school ? r.max : null,
    audience, withAdult: /with an adult|parent permission/i.test(t),
    languages: [...row.language.matchAll(/\b(GU|HI|EN|ISL)\b/g)].map((m) => m[1].toLowerCase()),
    account: row.account === 'Y', data: row.data as Derived['data'], reuse: row.reuse,
    openFromIndia: /Opened from India|India included/.test(row.note), kind: kindOf(row.url), sourceNote: row.note,
  };
}

/** Lowest age, with Std 1 counted as 6. Null means "all ages". */
export const lowestAge = (r: Pick<Derived, 'ageMin' | 'stdMin'>): number | null =>
  r.ageMin ?? (r.stdMin === null ? null : r.stdMin + 5);

/** 18+, teacher, helper and parent items never appear on a child page. */
export const allowedForChildren = (r: Derived): boolean => r.audience === 'child' && (lowestAge(r) ?? 0) < 18;

export type Area = 'stage-0' | 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4' | 'stage-5' | 'stage-6' | 'stage-7' | 'stage-8' | 'love' | `explore-${string}`;
/** "Call an adult first": the file says so, or it needs an account and small children may use it too. */
export const adultFirst = (r: Derived) => !!r.withAdult || (r.account && (lowestAge(r) ?? 0) < 12);
/** Should this item sit behind the "for bigger children" door in this part of the site? (SPEC section 8). Help with school has no door: there the Std decides. */
export function behindDoor(r: Derived, area: Area): boolean {
  const age = lowestAge(r) ?? 0;
  if (adultFirst(r) || age >= 12) return true;
  const limit = area === 'stage-0' ? 4 : /^stage-[4-8]$/.test(area) ? 10 : 6;
  return age > limit;
}
