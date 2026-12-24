// What is still missing before children may use the live site?   node scripts/launch-ready.ts
// It reads the owner's approvals and never changes them. The workflow shows the list on the page of each run on GitHub.
import { existsSync, readFileSync } from 'node:fs';
import { sourceProblems } from './check-rules.ts';
import { audioList, SILENT } from './audio-script.ts';
import { readApprovals } from '../src/lib/approvals.ts';
import { isReady, writeReady, type Ready } from '../src/lib/launch.ts';
import { daysBetween, daysLeft, isApproved, isDate, isOpenable, localDay, type Status } from '../src/lib/link-rules.ts';
import { factConfirmed, nameApproved, neededLive, shownLinks, type Approvals } from '../src/lib/rules.ts';
import type { Resource } from '../src/lib/resource-file.ts';
import { safetyKeys, safetyReady, safetyVersion } from '../src/lib/safety.ts';
import { fingerprint, gujaratiLines, lineApproved, recordingApproved, type WordFile } from '../src/lib/words.ts';
import { SAFETY_LESSONS } from '../src/lessons/children/index.ts';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const few = (list: string[], n = 5) => list.slice(0, n).join(', ') + (list.length > n ? ` and ${list.length - n} more` : '');
const picture = (n: string) => readFileSync(`src/art/${n}.svg`, 'utf8');
const safeLessons = (gu: WordFile, en: WordFile, approvals: Approvals) => SAFETY_LESSONS.filter((l) => safetyReady(l, safetyVersion(l, gu, en, picture), approvals.safety[l.id], approvals.lines, gu));
interface Count { have: number; of: number }
/** Recordings that the live site may play, and how many it needs: on the learning path (SPEC section 15), and on the other pages. */
export function recordings(gu: WordFile, en: WordFile, shown: Set<string>, approvals: Approvals, folder = 'public/audio'): { first: Count; path: Count; other: Count } {
  const safe = new Set(safeLessons(gu, en, approvals).flatMap(safetyKeys)); // these lines are needed only when their lesson is approved
  const need = gujaratiLines(gu, en).filter(([k]) => !SILENT.test(k) && (neededLive(k, shown, approvals) || safe.has(k)));
  const file = (k: string) => `${folder}/gu/${k}.m4a`, done = ([k, text]: [string, string]) => existsSync(file(k)) && recordingApproved(approvals.recordings[`gu/${k}`], text, fingerprint(readFileSync(file(k))));
  const count = (which: (n: number) => boolean): Count => { const list = need.filter(([k]) => which(audioList(k))); return { have: list.filter(done).length, of: list.length }; };
  return { first: count((n) => n === 1), path: count((n) => n < 4), other: count((n) => n === 4) };
}
export function launchReady(today: string, approvalsFile = 'src/data/approvals.json', statusFile = 'src/data/link-status.json', folder?: string): Ready {
  const approvals = readApprovals(approvalsFile), status = json<Record<string, Status>>(statusFile);
  const gu = json<WordFile>('src/i18n/gu.json'), en = json<WordFile>('src/i18n/en.json');
  const used = json<Resource[]>('src/data/resources.json').filter((r) => r.places.length), shown = shownLinks(used, status, approvals, today, 'live', { gu, en });
  const mistakes = sourceProblems('live', today, approvalsFile, statusFile).filter((p) => !/^(Not approved|Changed since approval): /.test(p));
  const need = gujaratiLines(gu, en).filter(([k]) => neededLive(k, shown, approvals)), missing = need.filter(([k, text]) => !lineApproved(text, approvals.lines[k]));
  const again = missing.filter(([k]) => approvals.lines[k]?.approvedBy);
  const called = (n: string) => isDate(approvals.helplines[n]?.calledOn) && daysBetween(today, approvals.helplines[n].calledOn) <= 1;
  const calls = ['1098', '14416', '1930'], silent = calls.filter((n) => !called(n));
  const safe = safeLessons(gu, en, approvals);
  const notOpen = used.filter((r) => !isOpenable(r.url, status[r.id], today));
  // A playlist is approved video by video, so it can have the owner's initials and still show nothing.
  const noName = used.filter((r) => isApproved(r, approvals.links[r.id]) && !nameApproved(r.id, approvals, { gu, en }));
  const noVideo = used.filter((r) => r.kind === 'youtube-playlist' && approvals.links[r.id]?.approvedBy && !shown.has(r.id) && !notOpen.includes(r) && !noName.includes(r)), notYes = used.filter((r) => !isApproved(r, approvals.links[r.id]) && !noVideo.includes(r));
  // Only the weekly check, or "Run workflow", opens the links. A green run after a small change says nothing about them.
  const lastLook = Object.values(status).map((x) => x.lastTried ?? '').sort().at(-1) ?? '', old = !isDate(lastLook) || daysBetween(lastLook, today) > 8;
  const soon = [...shown].filter((id) => (daysLeft(used.find((r) => r.id === id)!.url, status[id], today) ?? 0) <= 14);
  const facts = [...new Set(Object.keys(gu).flatMap((k) => /^fact\.([^.]+)/.exec(k)?.[1] ?? []))], known = facts.filter((f) => factConfirmed(approvals.facts[f]));
  const rec = recordings(gu, en, shown, approvals, folder);
  return {
    must: [
      { what: 'Gujarati lines approved by a native speaker', have: need.length - missing.length, of: need.length, note: missing.length ? `The live site cannot be built before this. ${again.length ? `${again.length} changed after they were approved. ` : ''}Missing: ${few(missing.map(([k]) => k))}` : '' },
      { what: 'No mistakes in the project files', have: mistakes.length ? 0 : 1, of: 1, note: few(mistakes, 3) },
      { what: 'Helplines called from Palana, and answered', have: calls.length - silent.length, of: calls.length, note: silent.length ? `Still to call: ${silent.join(', ')}` : '' },
      { what: 'Gujarati recordings for everything on the path', ...rec.path, note: rec.path.have < rec.path.of ? `Of the first list, for children who cannot read: ${rec.first.have} of ${rec.first.of}. Without a recording, a phone that has no Gujarati voice stays silent. The owner can decide that the first list is enough to begin` : '' },
      { what: '112 confirmed with the local police station', have: called('112') ? 1 : 0, of: 1, note: called('112') ? '' : 'Never make a test call to 112. Ask at the police station' },
    ],
    better: [
      { what: 'Links that children will see', have: shown.size, of: used.length, note: [old ? `**No computer opened the links since ${lastLook || 'the beginning'}. Press Run workflow**` : `Last look: ${lastLook}`, notYes.length ? `${notYes.length} are not approved` : '', notOpen.length ? `${notOpen.length} did not open in the last 35 days, or are marked bad: ${few(notOpen.map((r) => r.id))}` : '', noName.length ? `${noName.length} are approved, but the Gujarati line with their name is not: ${few(noName.map((r) => r.id))}` : '', noVideo.length ? `${noVideo.length} playlists have no video that somebody watched to the end: ${few(noVideo.map((r) => r.id))}` : '', soon.length ? `${soon.length} hide themselves within 14 days unless they are opened again: ${few(soon)}` : ''].filter(Boolean).join('. ') },
      { what: 'Safety lessons approved by a teacher or health worker, and every line by a native speaker', have: safe.length, of: SAFETY_LESSONS.length, note: safe.length < SAFETY_LESSONS.length ? `These stay away: ${SAFETY_LESSONS.filter((l) => !safe.includes(l)).map((l) => l.id).join(', ')}` : '' },
      { what: 'Gujarati recordings for the other pages', ...rec.other, note: rec.other.have < rec.other.of ? 'Parents, Help, Explore, links and the kite game' : '' },
      { what: 'Facts confirmed by a school', have: known.length, of: facts.length, note: known.length < facts.length ? `These stay away: ${facts.filter((f) => !known.includes(f)).join(', ')}` : '' },
    ],
  };
}
if (import.meta.main) {
  const r = launchReady(localDay());
  console.log(writeReady(r));
  console.error(isReady(r) ? 'READY' : 'NOT READY YET'); // only a report: it never makes a run red
}
