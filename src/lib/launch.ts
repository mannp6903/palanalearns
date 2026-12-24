// The launch (SPEC section 18b): which site belongs on the address, and what is still missing before children may use it.
import { LIVE } from './share.ts';

/** What GitHub says about the address. Null when the owner has not switched it on. */
export interface Pages { build_type: string | null; cname: string | null; html_url: string }
export interface Choice {
  mode: 'test' | 'live';
  /** The folder of the site on its address: / or /palanalearns/ */
  base: string;
  /** Empty when nothing may be published yet. */
  address: string;
}
/**
 * The owner chooses with one word on GitHub (the variable PALANA_SITE). Nobody else can put the live site online:
 * - no word, and no address of its own: the test site, as before
 * - an address of its own: the word must be there. If it gets lost, nothing is published, so drafts never replace the live site by accident
 * - "live": only on our own address, because the poster and the WhatsApp message lead there
 * - back to "test" while children use the live site: refused, because they would see drafts
 */
export function whichSite(word: string, pages: Pages | null, repo: string, online: 'test' | 'live' | '' = ''): Choice | { problem: string } {
  const w = word.trim().toLowerCase(), on = pages?.build_type === 'workflow';
  if (!['', 'test', 'live'].includes(w)) return { problem: `PALANA_SITE says "${word}". It must be one word: test or live` };
  if (on && pages.cname && !w) return { problem: `The address ${pages.cname} is switched on, but nobody said which site belongs there. Set the variable PALANA_SITE to test or live` };
  const own = new URL(LIVE).hostname;
  if (on && w === 'live' && pages.cname !== own) return { problem: `The live site belongs only on ${own}. First type ${own} under Settings, Pages, Custom domain` };
  const mode = w === 'live' ? 'live' : 'test';
  if (on && mode === 'test' && online === 'live') return { problem: 'The live site is online, and children would see drafts instead. The test site has its own small project. To take the live site down, use Settings, Pages, Unpublish site' };
  if (!on) return { mode, base: mode === 'live' ? '/' : `/${repo.replace(/^.*\//, '')}/`, address: '' };
  const at = new URL(pages.html_url); at.protocol = 'https:';
  if (!at.pathname.endsWith('/')) at.pathname += '/';
  return { mode, base: at.pathname, address: at.href };
}

export interface Part { what: string; have: number; of: number; /** What this means, or the first things that are missing. */ note: string }
/** Must: without it, nobody opens the site for children. Better: the site works, but something stays away. */
export interface Ready { must: Part[]; better: Part[] }
export const isReady = (r: Ready) => r.must.every((p) => p.have >= p.of);
/** The list in simple English, for the page of the run on GitHub. */
export function writeReady(r: Ready): string {
  const table = (parts: Part[]) => ['| | What | Done | Note |', '|---|---|---|---|', ...parts.map((p) => `| ${p.have >= p.of ? '✅' : '⬜'} | ${p.what} | ${p.have} of ${p.of} | ${p.note.replaceAll('|', '/').replaceAll('\n', ' ')} |`)].join('\n');
  return `## Ready to launch? ${isReady(r) ? 'Yes, everything that must be there is there' : 'Not yet'}

A computer counted this from the owner's approvals. It cannot see if something is really true. The whole list is \`docs/launch-checklist.md\`.

### Must be done before children use the site
${table(r.must)}

### The live site works without these, but something stays away
${table(r.better)}
`;
}
