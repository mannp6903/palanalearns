// Used by the test-site workflow when the newest version cannot be built and the last good one is published again.
//   node scripts/hide-removed.ts <status file of the last good version>
// It gets the newest link results, and links that are no longer in the resource file are marked, so they are hidden.
import { readFileSync, writeFileSync } from 'node:fs';
import { hideRemoved } from '../src/lib/link-rules.ts';
import { parseRows, slug } from '../src/lib/resource-file.ts';
const rows = parseRows(readFileSync('docs/palana-resources.md', 'utf8')).map((r) => ({ id: slug(r.name), url: r.url }));
writeFileSync(process.argv[2], JSON.stringify(hideRemoved(JSON.parse(readFileSync('src/data/link-status.json', 'utf8')), rows), null, 1) + '\n');
