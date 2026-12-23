// Reads the message the helper in Palana sends from the check desk. Refuses anything it does not understand.
// First line: palana-links 1. Then one line for each link: the day it was opened, the mark, the link, its address.
import { applyCheck, type Status } from './link-rules.ts';
import type { Resource } from './resource-file.ts';

export type Mark = 'opened' | 'not-opened';
export interface HelperMark { id: string; mark: Mark; day: string; url: string }
export const writeHelperMessage = (marks: HelperMark[]) => ['palana-links 1', ...marks.map((m) => `${m.day} ${m.mark} ${m.id} ${m.url}`)].join('\n');

export function readHelperMessage(text: string, list: Pick<Resource, 'id' | 'url'>[], today: string): HelperMark[] {
  const lines = text.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.shift() !== 'palana-links 1') throw new Error('The first line must be "palana-links 1"');
  const marks: HelperMark[] = [];
  for (const l of lines) {
    const m = /^(\d{4}-\d{2}-\d{2}) (opened|not-opened) ([a-z0-9-]+) (\S+)$/.exec(l);
    if (!m || Number.isNaN(Date.parse(m[1]))) throw new Error(`I do not understand this line: ${l.slice(0, 60)}`);
    const [, day, mark, id, url] = m;
    // One day of room, because India is ahead of the computer's own clock.
    if (Date.parse(day) > Date.parse(today) + 86_400_000) throw new Error(`The date ${day} is in the future`);
    if (!list.some((r) => r.id === id)) throw new Error(`There is no link called ${id}`);
    if (marks.some((x) => x.id === id)) throw new Error(`${id} is there twice`);
    marks.push({ id, mark: mark as Mark, day: day > today ? today : day, url });
  }
  if (!marks.length) throw new Error('There are no links in the message');
  return marks;
}
/** Each mark counts for its own day and its own address. If the address has changed since, the mark says nothing about the new one. */
export function applyHelper(status: Record<string, Status>, list: Pick<Resource, 'id' | 'url'>[], marks: HelperMark[]): { status: Record<string, Status>; skipped: string[] } {
  const out = { ...status }, skipped: string[] = [];
  for (const { id, mark, day, url } of marks) {
    if (list.find((r) => r.id === id)!.url !== url) { skipped.push(`${id}: the helper opened an older address (${url})`); continue; }
    const old = out[id]?.checkedUrl === url ? out[id] : { checkedUrl: url, lastOpened: null, openedBy: null, lastTried: null, result: null, title: null, note: '' };
    out[id] = applyCheck(old, { result: mark === 'opened' ? 'ok' : 'not-opened', by: 'palana' }, day);
  }
  return { status: out, skipped };
}
