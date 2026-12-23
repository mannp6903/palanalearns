// Help with school: which links belong to which class (SPEC section 10). There is no door here, the class decides.
import type { Resource } from './resource-file.ts';

export const STDS = Array.from({ length: 12 }, (_, i) => i + 1);
const EXAMS = ['state-examination-board-gujarat', 'navodaya-vidyalaya', 'gseb', 'national-scholarship-portal', 'digital-gujarat', 'mysy'];
/** The Gujarati maths page has Class 1 to 4 and 6 to 10. The other classes get the page for all of India. */
const KHAN_GUJARATI = [1, 2, 3, 4, 6, 7, 8, 9, 10];

/** "Std 10, 12" means those two only, not the one between them. */
const only = (r: Resource) => (/^Std \d+(, \d+)+$/.test(r.ageText) ? r.ageText.match(/\d+/g)!.map(Number) : null);
const fits = (r: Resource, std: number) => only(r)?.includes(std) ?? ((r.stdMin === null || std >= r.stdMin) && (r.stdMax === null || std <= r.stdMax));
export interface SchoolCard<R> { link: R; tip?: string }
export function schoolCards<R extends Resource>(links: R[], std: number): { cards: SchoolCard<R>[]; exams: R[] } {
  const get = (id: string) => links.find((r) => r.id === id && fits(r, std));
  const card = (id: string, tip?: string): SchoolCard<R>[] => { const link = get(id); return link ? [{ link, tip }] : []; };
  return {
    cards: [
      ...card('gujarati-textbooks-std-1-to-8', `std.${std}`), ...card('gujarati-textbooks-std-9-to-12', `std.${std}`),
      ...card('vande-gujarat', `channel.${Math.max(5, std)}`),
      ...card(KHAN_GUJARATI.includes(std) ? 'khan-academy-gujarati-maths' : 'khan-academy-india', `std.${std}`),
      ...card('phet-in-gujarati'),
      // Always last: it needs a mobile number and the school ID.
      ...card('g-shala-app'),
    ],
    exams: std >= 5 ? EXAMS.map(get).filter((r): r is R => !!r) : [],
  };
}
