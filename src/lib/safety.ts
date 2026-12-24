// Safety lessons need two approvals: a teacher or health worker for the whole lesson, and a native speaker for each line
// (SPEC section 13). Until both are there, the lesson is left out of the live site.
import { cardKeys, cardPictures } from '../lessons/children/index.ts';
import type { Lesson } from '../lessons/children/types.ts';
import { SCENES } from '../lessons/scenes.ts';
import { isDate } from './link-rules.ts';
import { fingerprint, hasGujarati, lineApproved, type LineApproval, type WordFile } from './words.ts';

export interface SafetyApproval { approvedBy: string; approvedOn: string; role: string; approvedVersion: string }
/** Who may approve a safety lesson. */
export const ROLES = ['teacher', 'health worker'];

export const safetyKeys = (l: Lesson): string[] => [...new Set(l.cards.flatMap(cardKeys))];
/** Made from the cards, all their words in both languages, and all their pictures. Any change makes the lesson a draft again. */
export function safetyVersion(l: Lesson, gu: WordFile, en: WordFile, picture: (name: string) => string): string {
  const used = l.cards.map(cardPictures);
  const scenes = [...new Set(used.flatMap((u) => u.scenes))].map((s) => SCENES[s]);
  const pics = [...new Set([...used.flatMap((u) => u.pics), ...scenes.flatMap((s) => [s.bg, ...s.on.map(([p]) => p)])])].sort();
  return fingerprint(JSON.stringify([l.cards, safetyKeys(l).map((k) => [k, gu[k], en[k]]), scenes, pics.map((p) => [p, picture(p)])]));
}
export const safetyApproved = (a: SafetyApproval | undefined, version: string): boolean =>
  !!a?.approvedBy?.trim() && isDate(a.approvedOn) && ROLES.includes(a.role) && a.approvedVersion === version;
/** Both approvals. Only then a child may see the lesson on the live site. */
export const safetyReady = (l: Lesson, version: string, approval: SafetyApproval | undefined, lines: Record<string, LineApproval>, gu: WordFile): boolean =>
  safetyApproved(approval, version) && safetyKeys(l).every((k) => !hasGujarati(gu[k]) || lineApproved(gu[k], lines[k]));
