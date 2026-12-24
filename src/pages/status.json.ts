// The small status file. Phones read it to hide links that went bad after the page was saved.
import { isApproved, isOpenable } from '../lib/link-rules.ts';
import { approvals, MODE, resources, status, TODAY } from '../lib/site.ts';
export const GET = () => new Response(JSON.stringify({
  built: TODAY,
  /** test or live. */
  site: MODE,
  // Which version of the project this is. The workflow uses it to find the last good one.
  version: process.env.PALANA_VERSION ?? '',
  links: Object.fromEntries(resources.filter((r) => r.places.length).map((r) => {
    const s = status[r.id];
    // The date is judged by the phone, so "marked bad" or "address changed" makes a link 0 here. On the live site also a link
    // that the owner does not approve any more, because a page that was saved on a phone may still have it.
    return [r.id, [s?.lastOpened ?? null, s && isOpenable(r.url, s, s.lastOpened ?? '') && (MODE === 'test' || isApproved(r, approvals.links[r.id])) ? 1 : 0]];
  })),
}));
