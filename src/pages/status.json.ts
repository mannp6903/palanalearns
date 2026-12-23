// The small status file. Phones read it to hide links that went bad after the page was saved.
import { isOpenable } from '../lib/link-rules.ts';
import { resources, status, TODAY } from '../lib/site.ts';
export const GET = () => new Response(JSON.stringify({
  built: TODAY,
  // Which version of the project this is. The test-site workflow uses it to find the last good one.
  version: process.env.PALANA_VERSION ?? '',
  links: Object.fromEntries(resources.filter((r) => r.places.length).map((r) => {
    const s = status[r.id];
    // The date is judged by the phone, so only "marked bad" or "address changed" makes a link 0 here.
    return [r.id, [s?.lastOpened ?? null, s && isOpenable(r.url, s, s.lastOpened ?? '') ? 1 : 0]];
  })),
}));
