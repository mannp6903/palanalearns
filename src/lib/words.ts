// All words live in src/i18n/gu.json and src/i18n/en.json, with the same keys.
import { createHash } from 'node:crypto';
import { isDate } from './link-rules.ts';

export type Lang = 'gu' | 'en';
export type WordFile = Record<string, string>;
export interface LineApproval { approvedBy: string; approvedOn: string; approvedText: string }

/** Which voice must read this text. One Gujarati letter is enough to need the Gujarati voice. */
export const spokenLang = (text: string): Lang => (/[\u0A80-\u0AFF]/.test(text) ? 'gu' : 'en');
export const hasGujarati = (text: string) => /[\u0A80-\u0AFF]/.test(text);

export function lineApproved(text: string, a: LineApproval | undefined): boolean {
  return !!a && !!a.approvedBy?.trim() && isDate(a.approvedOn) && a.approvedText === text;
}

/**
 * Every Gujarati line that a person can see, from both files. The English file holds some too: the letters, the words
 * a child learns, and the name of the language. They need approval and recordings just the same.
 */
export const gujaratiLines = (gu: WordFile, en: WordFile): [key: string, text: string][] =>
  Object.keys(gu).flatMap((k): [string, string][] => (hasGujarati(gu[k]) ? [[k, gu[k]]] : hasGujarati(en[k] ?? '') ? [[k, en[k]]] : []));
/** The Gujarati that one key shows, or null if it has none. */
export const gujaratiOf = (key: string, gu: WordFile, en: WordFile): string | null => [gu[key], en[key]].find((x) => x && hasGujarati(x)) ?? null;
/** The same Gujarati on both pages, or one of them would never be approved. */
export const differentGujarati = (gu: WordFile, en: WordFile): string[] =>
  Object.keys(gu).filter((k) => hasGujarati(gu[k]) && hasGujarati(en[k] ?? '') && gu[k] !== en[k]).map((k) => `Gujarati in en.json is not the same as in gu.json: ${k}`);

export interface RecordingApproval { approvedBy: string; approvedOn: string; approvedText: string; approvedFile: string }
/** Recordings are kept by the language that is spoken, so a Gujarati letter sounds the same on the English pages. */
export const recordingId = (key: string, text: string) => `${spokenLang(text)}/${key}`;
/** A recording counts only for the exact line and the exact sound file that were approved. */
export const recordingApproved = (a: RecordingApproval | undefined, text: string, file: string) => lineApproved(text, a) && a!.approvedFile === file;

export function missingWords(gu: WordFile, en: WordFile): string[] {
  const out: string[] = [];
  for (const k of new Set([...Object.keys(gu), ...Object.keys(en)])) {
    if (!gu[k]?.trim()) out.push(`Gujarati missing: ${k}`);
    if (!en[k]?.trim()) out.push(`English missing: ${k}`);
  }
  return out;
}

export const fingerprint = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex').slice(0, 16);
