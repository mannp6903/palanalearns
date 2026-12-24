// Credits: what we took from others, with its full licence (SPEC section 19). Used by the Thanks page and by the build rules.
import { readFileSync } from 'node:fs';
/** The licence in its own words, one piece for each paragraph. Only the line ends in the middle of a sentence are gone, and a list of
 * other programs that the maker used, because those never reach a phone. */
export const licenceParts = (file: string): string[] => readFileSync(file, 'utf8').split(/^# Licenses of bundled dependencies/m)[0].replace(/^# .*$/gm, '').trim().split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim());
