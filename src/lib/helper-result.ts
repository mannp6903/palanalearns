// Reads the message the helper in Palana sends from the check desk. Refuses anything it does not understand.
import { applyCheck, type Status } from './link-rules.ts';
import type { Resource } from './resource-file.ts';

export function readHelperMessage(text: string, list: Pick<Resource, 'id' | 'url'>[], today: string): { date: string; marks: Record<string, 'opened' | 'not-opened'> } {
  const lines = text.trim().split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.shift() !== 'palana-links 1') throw new Error('The first line must be "palana-links 1"');
  const date = /^date (\d{4}-\d{2}-\d{2})$/.exec(lines.shift() ?? '')?.[1];
  if (!date || Number.isNaN(Date.parse(date))) throw new Error('The second line must be a date');
  // One day of room, because India is ahead of the computer's own clock.
  if (Date.parse(date) > Date.parse(today) + 86_400_000) throw new Error(`The date ${date} is in the future`);
  const marks: Record<string, 'opened' | 'not-opened'> = {};
  for (const l of lines) {
    const m = /^(opened|not-opened) ([a-z0-9-]+)$/.exec(l);
    if (!m) throw new Error(`I do not understand this line: ${l.slice(0, 60)}`);
    if (!list.some((r) => r.id === m[2])) throw new Error(`There is no link called ${m[2]}`);
    if (marks[m[2]]) throw new Error(`${m[2]} is there twice`);
    marks[m[2]] = m[1] as 'opened' | 'not-opened';
  }
  if (!Object.keys(marks).length) throw new Error('There are no links in the message');
  return { date, marks };
}
export function applyHelper(status: Record<string, Status>, list: Pick<Resource, 'id' | 'url'>[], message: ReturnType<typeof readHelperMessage>): Record<string, Status> {
  const out = { ...status };
  for (const [id, mark] of Object.entries(message.marks)) {
    const url = list.find((r) => r.id === id)!.url;
    const old = out[id]?.checkedUrl === url ? out[id] : { checkedUrl: url, lastOpened: null, openedBy: null, lastTried: null, result: null, title: null, note: '' };
    out[id] = applyCheck(old, { result: mark === 'opened' ? 'ok' : 'not-opened', by: 'palana' }, message.date);
  }
  return out;
}
