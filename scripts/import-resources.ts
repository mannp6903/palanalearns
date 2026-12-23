// Makes src/data/resources.json from docs/palana-resources.md. Run again if the owner changes that file.
// Only the "places" below are our own choice. Everything else comes from the owner's file.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { derive, parseRows, type Resource } from '../src/lib/resource-file.ts';

const PLACES: Record<string, string[]> = {
  'stage-0': ['be-internet-awesome-google'],
  'stage-1': ['kakko-song-krv-creations', 'kakko-song-super-child', 'read-along-by-google-app', 'read-along-by-google-website', 'storyweaver-gujarati-stories', 'gujarati-textbooks-std-1-to-8', 'matra-and-barakhadi-rasik-education'],
  'stage-2': ['storyweaver-gujarati-stories', 'pratham-open-school', 'khan-academy-gujarati-maths', 'vande-gujarat'],
  'stage-3': ['read-along-by-google-app', 'read-along-by-google-website', 'learnenglish-kids-british-council', 'vijay-nakiya', 'learn-english-with-sameer', 'sameer-60-day-beginner-playlist', 'gujlish'],
  'stage-4': ['gujarati-textbooks-std-1-to-8', 'gujarati-textbooks-std-9-to-12', 'vande-gujarat', 'khan-academy-gujarati-maths', 'phet-in-gujarati', 'diksha-website', 'g-shala-app', 'state-examination-board-gujarat'],
  'stage-5': ['gboard', 'learnfree-was-gcfglobal', 'spoken-tutorial-in-gujarati-iit-bombay'],
  'stage-6': ['scratchjr', 'blockly-games', 'code-org-now-codeai', 'scratch', 'mit-app-inventor', 'codewithharry', 'freecodecamp', 'cs50x-harvard'],
  'stage-7': ['ai-for-oceans', 'teachable-machine', 'machine-learning-for-kids', 'skill-india-digital-hub-soar-ai-courses', 'yuva-ai-for-all'],
  'stage-8': ['google-machine-learning-crash-course', 'kaggle-learn', 'microsoft-ai-for-beginners', 'fast-ai', 'national-scholarship-portal', 'digital-gujarat', 'mysy', 'bharat-skills', 'skill-india-digital-hub-soar-ai-courses'],
  // "What do you love?": which link belongs to which picture is in src/lib/love.ts.
  love: ['scratch', 'scratchjr', 'chrome-music-lab', 'teachable-machine', 'arvind-gupta-toys-from-trash'],
  // Explore: at most 6 of the best items for each topic. The owner sees the picks before they are final (docs/review-list.md).
  'explore-stories': ['storyweaver-gujarati-stories', 'global-digital-library', 'storyweaver-hindi-reading-programme', 'gujarati-lexicon', 'ekatra-foundation', 'gujarati-vishwakosh'],
  'explore-science': ['phet-in-gujarati', 'arvind-gupta-toys-from-trash', 'olabs', 'gujcost'],
  'explore-maths': ['khan-academy-gujarati-maths', 'polypad', 'geogebra'],
  'explore-english': ['read-along-by-google-app', 'learnenglish-kids-british-council', 'khan-academy-grammar', 'learnenglish-teens-british-council', 'bbc-learning-english'],
  'explore-computers': ['scratchjr', 'code-org-now-codeai', 'blockly-games', 'scratch', 'learnfree-was-gcfglobal', 'spoken-tutorial-in-gujarati-iit-bombay'],
  'explore-ai': ['ai-for-oceans', 'teachable-machine', 'machine-learning-for-kids', 'yuva-ai-for-all'],
  'explore-art': ['chrome-music-lab', 'google-arts-culture'],
  'explore-country': ['indian-culture-portal', 'khan-academy-history-and-civics'],
  'explore-money': ['rbi-money-lessons', 'ncfe', 'sebi-investor'],
  'explore-signs': ['indian-sign-language-centre'],
  // Which of these a child sees depends on the class (src/lib/school.ts).
  school: ['gujarati-textbooks-std-1-to-8', 'gujarati-textbooks-std-9-to-12', 'vande-gujarat', 'khan-academy-gujarati-maths', 'khan-academy-india', 'phet-in-gujarati', 'g-shala-app', 'state-examination-board-gujarat', 'navodaya-vidyalaya', 'gseb', 'national-scholarship-portal', 'digital-gujarat', 'mysy'],
  parents: ['state-examination-board-gujarat', 'navodaya-vidyalaya', 'national-scholarship-portal', 'digital-gujarat', 'mysy'],
};
/** What a child should know before opening. Each one follows from the note in the owner's file. */
const WARNINGS: Record<string, string[]> = {
  'gujarati-lexicon': ['ads'], 'learnenglish-teens-british-council': ['paid'], 'spoken-tutorial-in-gujarati-iit-bombay': ['computer'], scratchjr: ['big'],
  scratch: ['share'], 'code-org-now-codeai': ['codeGu'], 'skill-india-digital-hub-soar-ai-courses': ['soar'], 'cs50x-harvard': ['free'],
  gseb: ['dates'], 'state-examination-board-gujarat': ['dates'], 'g-shala-app': ['id'], 'global-digital-library': ['gujarati'],
  'teachable-machine': ['camera'], 'machine-learning-for-kids': ['share'],
};

const rows = parseRows(readFileSync('docs/palana-resources.md', 'utf8'));
const list: Resource[] = rows.map((row) => {
  const d = derive(row);
  const places = Object.keys(PLACES).filter((p) => PLACES[p].includes(d.id));
  return { ...d, places, nameKey: places.length ? `link.${d.id}.name` : null, warningKeys: places.length ? (WARNINGS[d.id] ?? []).map((w) => `warn.${w}`) : [] };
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
