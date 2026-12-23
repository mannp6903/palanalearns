// Saves the result the helper in Palana sent:  npm run helper-result -- message.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { applyHelper, readHelperMessage } from '../src/lib/helper-result.ts';
const list = JSON.parse(readFileSync('src/data/resources.json', 'utf8'));
const status = JSON.parse(readFileSync('src/data/link-status.json', 'utf8'));
try {
  const message = readHelperMessage(readFileSync(process.argv[2] ?? 0, 'utf8'), list, new Date().toISOString().slice(0, 10));
  const next = applyHelper(status, list, message);
  for (const id of Object.keys(message.marks)) console.log(`${id}: ${status[id]?.result ?? 'no check yet'} (${status[id]?.lastOpened ?? '-'})  now  ${next[id].result} (${next[id].lastOpened ?? '-'})`);
  writeFileSync('src/data/link-status.json', JSON.stringify(next, null, 1) + '\n');
} catch (e) { console.error(`Nothing was saved. ${(e as Error).message}`); process.exit(1); }
