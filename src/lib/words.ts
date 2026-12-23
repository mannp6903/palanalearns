// All words live in src/i18n/gu.json and src/i18n/en.json, with the same keys.
import { createHash } from 'node:crypto';

export type Lang = 'gu' | 'en';
export type WordFile = Record<string, string>;
export interface LineApproval { approvedBy: string; approvedOn: string; approvedText: string }

/** Which voice must read this text. One Gujarati letter is enough to need the Gujarati voice. */
export const spokenLang = (text: string): Lang => (/[\u0A80-\u0AFF]/.test(text) ? 'gu' : 'en');
export const hasGujarati = (text: string) => /[\u0A80-\u0AFF]/.test(text);

export function lineApproved(text: string, a: LineApproval | undefined): boolean {
  return !!a && !!a.approvedBy?.trim() && /^\d{4}-\d{2}-\d{2}$/.test(a.approvedOn ?? '') && a.approvedText === text;
}

export function missingWords(gu: WordFile, en: WordFile): string[] {
  const out: string[] = [];
  for (const k of new Set([...Object.keys(gu), ...Object.keys(en)])) {
    if (!gu[k]?.trim()) out.push(`Gujarati missing: ${k}`);
    if (!en[k]?.trim()) out.push(`English missing: ${k}`);
  }
  return out;
}

export const fingerprint = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex').slice(0, 16);
