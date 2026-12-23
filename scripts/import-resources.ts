// Makes src/data/resources.json from docs/palana-resources.md. Run again if the owner changes that file.
// Only the "places" below are our own choice. Everything else comes from the owner's file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { derive, parseRows, type Resource } from '../src/lib/resource-file.ts';

const PLACES: Record<string, string[]> = {
  'stage-0': ['be-internet-awesome-google'],
  'stage-1': ['kakko-song-krv-creations', 'kakko-song-super-child', 'read-along-by-google-app', 'read-along-by-google-website', 'storyweaver-gujarati-stories', 'gujarati-textbooks-std-1-to-8', 'matra-and-barakhadi-rasik-education'],
  'stage-2': ['storyweaver-gujarati-stories', 'pratham-open-school', 'khan-academy-gujarati-maths', 'vande-gujarat'],
  'stage-3': ['read-along-by-google-app', 'read-along-by-google-website', 'learnenglish-kids-british-council', 'vijay-nakiya', 'learn-english-with-sameer', 'sameer-60-day-beginner-playlist', 'gujlish'],
  // Which of these a child sees depends on the class (src/lib/school.ts).
  school: ['gujarati-textbooks-std-1-to-8', 'gujarati-textbooks-std-9-to-12', 'vande-gujarat', 'khan-academy-gujarati-maths', 'khan-academy-india', 'phet-in-gujarati', 'state-examination-board-gujarat', 'navodaya-vidyalaya', 'national-scholarship-portal', 'digital-gujarat', 'mysy'],
  parents: ['state-examination-board-gujarat', 'navodaya-vidyalaya', 'national-scholarship-portal', 'digital-gujarat', 'mysy'],
};

const rows = parseRows(readFileSync('docs/palana-resources.md', 'utf8'));
const list: Resource[] = rows.map((row) => {
  const d = derive(row);
  const places = Object.keys(PLACES).filter((p) => PLACES[p].includes(d.id));
  return { ...d, places, nameKey: places.length ? `link.${d.id}.name` : null, warningKeys: [] };
});
for (const id of new Set(Object.values(PLACES).flat())) if (!list.some((r) => r.id === id)) console.log(`::warning::${id} is no longer in the resource file, so it is not on the site any more`);
writeFileSync('src/data/resources.json', JSON.stringify(list, null, 1) + '\n');

// The 106 links in the file on 23 December 2026 start with that date. Anything added later starts with no date.
const statusFile = 'src/data/link-status.json';
const first = !existsSync(statusFile);
const status = first ? {} : JSON.parse(readFileSync(statusFile, 'utf8'));
let added = 0;
for (const r of list) {
  if (status[r.id]?.checkedUrl === r.url) continue;
  status[r.id] = { checkedUrl: r.url, lastOpened: first ? '2026-12-23' : null, openedBy: first ? 'file' : null, lastTried: null, result: null, title: null, note: '' };
  added++;
}
for (const id of Object.keys(status)) if (!list.some((r) => r.id === id)) delete status[id];
writeFileSync(statusFile, JSON.stringify(status, null, 1) + '\n');
console.log(`${list.length} links read, ${list.filter((r) => r.places.length).length} used in this phase, ${added} new in the status file.`);
