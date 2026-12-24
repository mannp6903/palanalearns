// Used by the test-site workflow when the newest version cannot be built and the last good one is published again.
//   node scripts/hide-removed.ts <status file of the last good version>
//   PALANA_SITE_MODE   live: links that the owner does not approve any more are hidden too
// It gets the newest link results, and links that the owner took out are marked, so they are hidden.
import { readFileSync, writeFileSync } from 'node:fs';
import { hideRemoved, isApproved, type LinkApproval } from '../src/lib/link-rules.ts';
import { parseRows, slug, type Resource } from '../src/lib/resource-file.ts';
const json = <T>(f: string) => JSON.parse(readFileSync(f, 'utf8')) as T;
let rows = parseRows(readFileSync('docs/palana-resources.md', 'utf8')).map((r) => ({ id: slug(r.name), url: r.url }));
if (process.env.PALANA_SITE_MODE === 'live') {
  let yes: Record<string, LinkApproval> = {};
  // A comma can get lost when the owner edits the file by hand. Then nobody knows what is approved, so every link is hidden until it is repaired.
  try { yes = json<{ links: Record<string, LinkApproval> }>(process.env.PALANA_APPROVALS ?? 'src/data/approvals.json').links ?? {}; } catch { console.log('::error::src/data/approvals.json cannot be read. All outside links are hidden until it is repaired.'); }
  const list = json<Resource[]>('src/data/resources.json');
  rows = rows.filter((x) => list.some((r) => r.id === x.id && isApproved(r, yes[r.id])));
}
writeFileSync(process.argv[2], JSON.stringify(hideRemoved(json('src/data/link-status.json'), rows), null, 1) + '\n');
