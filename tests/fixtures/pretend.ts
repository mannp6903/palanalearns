// Pretend approvals, made fresh for each test and written to a temporary folder.
// They are never saved in the project and never used for a site that is published.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Approvals } from '../../src/lib/rules.ts';
import type { Status } from '../../src/lib/link-rules.ts';
import type { Resource } from '../../src/lib/resource-file.ts';
import { gujaratiLines } from '../../src/lib/words.ts';
import { safetyVersion } from '../../src/lib/safety.ts';
import { SAFETY_LESSONS } from '../../src/lessons/children/index.ts';

const read = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
export const DAY = '2026-12-24';
const who = { approvedBy: 'TEST', approvedOn: DAY };
export function everythingApproved(): Approvals {
  const gu = read<Record<string, string>>('src/i18n/gu.json'), en = read<Record<string, string>>('src/i18n/en.json'), list = read<Resource[]>('src/data/resources.json');
  return {
    links: Object.fromEntries(list.filter((r) => r.places.length).map((r) => [r.id, { ...who, approvedUrl: r.url, ...(r.kind.startsWith('youtube') ? { watchedOn: DAY } : {}) }])),
    lines: Object.fromEntries(gujaratiLines(gu, en).map(([k, v]) => [k, { ...who, approvedText: v }])),
    safety: Object.fromEntries(SAFETY_LESSONS.map((l) => [l.id, { ...who, role: 'teacher', approvedVersion: safetyVersion(l, gu, en, (n) => readFileSync(`src/art/${n}.svg`, 'utf8')) }])),
    recordings: {}, helplines: {},
    facts: Object.fromEntries(Object.keys(gu).filter((k) => k.startsWith('fact.')).map((k) => [k.split('.')[1], { confirmedBy: 'TEST', confirmedOn: DAY }])),
  };
}
export const nothingApproved = (): Approvals => ({ links: {}, lines: {}, safety: {}, recordings: {}, facts: {}, helplines: {} });
/** Every link opened on 23 December 2026, so the tests do not change with the real link checks. */
export const OPENED = '2026-12-23';
export const PLAYLIST = 'matra-and-barakhadi-rasik-education';
export function everythingOpened(): Record<string, Status> {
  return Object.fromEntries(read<Resource[]>('src/data/resources.json').map((r) => [r.id, { checkedUrl: r.url, lastOpened: OPENED, openedBy: 'file', lastTried: null, result: null, title: null, note: '' } satisfies Status]));
}
export function save(a: unknown): string { const f = join(mkdtempSync(join(tmpdir(), 'palana-')), 'pretend.json'); writeFileSync(f, JSON.stringify(a)); return f; }
