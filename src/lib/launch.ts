// The launch (SPEC section 18b): which site belongs on the address, and what is still missing before children may use it.
import { LIVE } from './share.ts';

/** What GitHub says about the address. Null when the owner has not switched it on. */
export interface Pages { build_type: string | null; cname: string | null; html_url: string }
/** What answers at the address right now. "no answer" is anything but our own site or a clear "not found". */
export type Online = 'test' | 'live' | 'nothing' | 'no answer';
export interface Choice {
  mode: 'test' | 'live';
  /** The folder of the site on its address: / or /palanalearns/ */
  base: string;
  /** Empty when nothing may be published. */
  address: string;
}
/**
 * The owner chooses with one word on GitHub (the variable PALANA_SITE). Nobody else can put the live site online:
 * - no word, and no address of its own: the test site, as before
 * - an address of its own: the word must be there. If it gets lost, nothing is published, so drafts never replace the live site by accident
 * - "live": only on our own address, because the poster and the WhatsApp message lead there. If publishing is not possible at all, that is a
 *   mistake that must be seen, because then dead links do not disappear any more
 * - back to "test" while children use the live site, or while nobody knows if they do: refused, because they would see drafts
 * - "off": nothing is published at all, so a site that the owner took down stays down
 */
export function whichSite(word: string, pages: Pages | null, repo: string, online: Online = 'nothing'): Choice | { problem: string } {
  const w = word.trim().toLowerCase(), on = pages?.build_type === 'workflow', folder = `/${repo.replace(/^.*\//, '')}/`;
  if (!['', 'test', 'live', 'off'].includes(w)) return { problem: `PALANA_SITE says "${word}". It must be one word: test, live or off` };
  if (w === 'off') return on && (online === 'test' || online === 'live')
    ? { problem: 'PALANA_SITE says off, but the site is still online. To take it down, press Settings, Pages, Unpublish site' }
    : { mode: 'test', base: folder, address: '' };
  if (on && pages.cname && !w) return { problem: `The address ${pages.cname} is switched on, but nobody said which site belongs there. Set the variable PALANA_SITE to test or live` };
  const own = new URL(LIVE).hostname;
  if (w === 'live' && !on) return { problem: 'PALANA_SITE says live, but GitHub cannot publish. So dead links do not disappear. Choose Settings, Pages, Source: GitHub Actions' };
  if (on && w === 'live' && pages.cname !== own) return { problem: `The live site belongs only on ${own}. First type ${own} under Settings, Pages, Custom domain` };
  const mode = w === 'live' ? 'live' : 'test';
  if (on && mode === 'test' && online === 'live') return { problem: 'The live site is online, and children would see drafts instead. The test site has its own small project. To take the live site down, see "Everything must go away at once" in the checklist' };
  if (on && mode === 'test' && pages.cname && online === 'no answer') return { problem: `${pages.cname} does not answer yet, so nobody knows if children use the live site there. Wait until the address works, then press Run workflow` };
  if (!on) return { mode, base: folder, address: '' };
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
