// Everything the pages need while the site is being built: words, sounds, links and approvals.
import { existsSync, readFileSync } from 'node:fs';
import type { Resource } from './resource-file.ts';
import { isApproved, watchedVideos, type Status } from './link-rules.ts';
import { factConfirmed, shownLinks, type Approvals } from './rules.ts';
import { safetyReady, safetyVersion } from './safety.ts';
import { OPTIONAL } from './path.ts';
import { TOPICS } from './topics.ts';
import { LESSON_LIST, SAFETY_LESSONS } from '../lessons/children/index.ts';
import type { Lesson } from '../lessons/children/types.ts';
import { fingerprint, recordingApproved, recordingId, spokenLang, type Lang, type WordFile } from './words.ts';

const json = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

export const MODE: 'test' | 'live' = process.env.PALANA_MODE === 'live' ? 'live' : 'test';
export const TODAY = process.env.PALANA_TODAY ?? new Date().toISOString().slice(0, 10);
export const words: Record<Lang, WordFile> = { gu: json('src/i18n/gu.json'), en: json('src/i18n/en.json') };
export const resources = json<Resource[]>('src/data/resources.json');
export const status = json<Record<string, Status>>(process.env.PALANA_STATUS ?? 'src/data/link-status.json');
/** Tests use pretend approvals and link results from other files. The real approvals are never filled in by a tool. */
export const approvals = json<Approvals>(process.env.PALANA_APPROVALS ?? 'src/data/approvals.json');

export function t(lang: Lang, key: string): string {
  const text = words[lang][key];
  if (!text) throw new Error(`No words for "${key}" in ${lang}.json`);
  return text;
}

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const asset = (path: string) => BASE + path;
export const href = (lang: Lang, path = '') => BASE + (lang === 'en' ? 'en/' : '') + path;
/** Both languages of every page: Gujarati at the address itself, English under /en/. */
export const bothLanguages = () => [{ params: { lang: undefined } }, { params: { lang: 'en' } }];
export const langOf = (param: string | undefined): Lang => (param === 'en' ? 'en' : 'gu');

/** One spoken line: [key, text, which voice, recording or nothing]. */
export type Sound = [key: string, text: string, voice: Lang, file: string];

export function recording(key: string, text: string): string {
  const id = recordingId(key, text);
  const path = `audio/${id}.m4a`;
  const file = `public/${path}`;
  if (!existsSync(file)) return '';
  if (MODE === 'live' && !recordingApproved(approvals.recordings[id], text, fingerprint(readFileSync(file)))) return '';
  return asset(path);
}
export const sound = (lang: Lang, key: string): Sound => {
  const text = t(lang, key);
  return [key, text, spokenLang(text), recording(key, text)];
};
export const sounds = (lang: Lang, ...keys: string[]) => JSON.stringify(keys.map((k) => sound(lang, k)));
/** Marks Gujarati words on an English page (and the other way round), so screen readers use the right voice. */
export const other = (lang: Lang, key: string): Lang | undefined => {
  const l = spokenLang(t(lang, key));
  return l === lang ? undefined : l;
};

export interface ShownLink extends Resource { approved: boolean; opened: string }
export function linksFor(place?: string): ShownLink[] {
  const order = Object.keys(LINK_PICTURES); // songs first, because small children start there
  const shown = shownLinks(resources, status, approvals, TODAY, MODE);
  return resources
    .filter((r) => shown.has(r.id) && (!place || r.places.includes(place)))
    .map((r) => ({ ...r, approved: isApproved(r, approvals.links[r.id]), opened: status[r.id].lastOpened! }))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

/** Pictures for our link buttons. All drawn by us, never the other site's logo. */
export const LINK_PICTURES: Record<string, string> = {
  'kakko-song-krv-creations': 'i-song', 'kakko-song-super-child': 'i-song', 'matra-and-barakhadi-rasik-education': 'i-video',
  'read-along-by-google-app': 'i-read', 'read-along-by-google-website': 'i-mouth', 'storyweaver-gujarati-stories': 'i-story',
  'learnenglish-kids-british-council': 'i-english', 'pratham-open-school': 'i-video', 'be-internet-awesome-google': 'i-shield',
  'gujarati-textbooks-std-1-to-8': 'i-book', 'gujarati-textbooks-std-9-to-12': 'i-book', 'vande-gujarat': 'i-tv', 'khan-academy-gujarati-maths': 'i-math', 'khan-academy-india': 'i-math', 'phet-in-gujarati': 'i-lab',
  'vijay-nakiya': 'i-video', 'learn-english-with-sameer': 'i-video', 'sameer-60-day-beginner-playlist': 'i-video', gujlish: 'i-video',
  'state-examination-board-gujarat': 'i-exam', 'navodaya-vidyalaya': 'i-school',
  'national-scholarship-portal': 'scholar', 'digital-gujarat': 'i-office', mysy: 'diploma',
  'global-digital-library': 'i-book', 'storyweaver-hindi-reading-programme': 'telling', 'gujarati-lexicon': 's-bookShut', 'ekatra-foundation': 'reads', 'gujarati-vishwakosh': 'gnan',
  'arvind-gupta-toys-from-trash': 'heli', olabs: 'bowlFloats', gujcost: 'rocketBalloon', polypad: 'shatkon', geogebra: 's-circles',
  'khan-academy-grammar': 'i-english', 'learnenglish-teens-british-council': 'hello', 'bbc-learning-english': 's-bubbleHi',
  scratchjr: 's-kid', 'code-org-now-codeai': 'codeBlocks', 'blockly-games': 'gameBoard', scratch: 's-blocks', gboard: 'keyboard', 'learnfree-was-gcfglobal': 'mouse', 'spoken-tutorial-in-gujarati-iit-bombay': 'i-computer',
  'mit-app-inventor': 's-phoneList', codewithharry: 'i-video', freecodecamp: 's-computer', 'cs50x-harvard': 'diploma',
  'ai-for-oceans': 'fish', 'teachable-machine': 'robot', 'machine-learning-for-kids': 'dataCards', 'yuva-ai-for-all': 'friends', 'skill-india-digital-hub-soar-ai-courses': 'gears',
  'google-machine-learning-crash-course': 's-ninety', 'kaggle-learn': 'dataCards', 'microsoft-ai-for-beginners': 's-photos', 'fast-ai': 'drone', 'bharat-skills': 'i-make',
  'chrome-music-lab': 'i-song', 'google-arts-culture': 'rang', 'indian-culture-portal': 'mor', 'khan-academy-history-and-civics': 'i-office',
  'rbi-money-lessons': 'paisa', ncfe: 'coin', 'sebi-investor': 'i-money', 'indian-sign-language-centre': 'signHands',
  'diksha-website': 'i-school', gseb: 'i-exam', 'g-shala-app': 'teacher',
};
/**
 * What to choose on the other website, by link. The page before the link shows the one that fits:
 * /go/vande-gujarat/?tip=channel.7 shows the words tip.channel.7.
 */
const numbers = (what: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${what}.${from + i}`);
export const TIPS: Record<string, string[]> = {
  'storyweaver-gujarati-stories': ['level.1', 'level.2'], 'read-along-by-google-app': ['english'], 'read-along-by-google-website': ['english'],
  'gujarati-textbooks-std-1-to-8': numbers('std', 1, 8), 'gujarati-textbooks-std-9-to-12': numbers('std', 9, 12),
  'vande-gujarat': numbers('channel', 5, 12), 'khan-academy-gujarati-maths': numbers('std', 1, 10), 'khan-academy-india': numbers('std', 5, 12),
};
export const pictureFor = (id: string) => {
  const p = LINK_PICTURES[id];
  if (!p) throw new Error(`No picture for link ${id}`);
  return p;
};

/** School amounts are hidden on the live site until a school confirmed them. */
export const factsFor = (...ids: string[]) => ids.map((id) => ({ id, ok: factConfirmed(approvals.facts[id]) })).filter((f) => MODE === 'test' || f.ok);

/**
 * The age sign: a key in the word files, such as sign.age.5, sign.std.9 or sign.std.5to8.
 * For ages only the lowest one is shown, so that no older child feels too old for it.
 */
export function ageKey(r: Resource): string | null {
  if (r.stdMin !== null) return /^After/.test(r.ageText) ? `sign.std.${r.stdMin}` : r.stdMin === r.stdMax ? `sign.std.${r.stdMin}only` : r.stdMax ? `sign.std.${r.stdMin}to${r.stdMax}` : `sign.std.${r.stdMin}`;
  return r.ageMin === null ? null : `sign.age.${r.ageMin}`;
}
export interface Sign { pic: string; key: string }
export function signsFor(r: Resource): Sign[] {
  const out: Sign[] = [];
  if (r.account || r.withAdult) out.push({ pic: 'i-adult', key: 'sign.adult' });
  const age = ageKey(r);
  if (age) out.push({ pic: 'i-age', key: age });
  // An app that works offline still uses data once, to get it.
  out.push({ pic: 'i-data', key: r.kind === 'app' && r.data === 'OFF' ? 'sign.dataonce' : 'sign.data' });
  if (r.data === 'OFF') out.push({ pic: 'i-offline', key: 'sign.offline' });
  for (const l of r.languages) if (['gu', 'en', 'hi', 'isl'].includes(l)) out.push({ pic: 'i-lang', key: `sign.lang.${l}` });
  return out;
}
/**
 * Videos in a playlist, by number. Once the link checker knows the id of each video, only that one video is opened,
 * so nothing can follow it. On the live site only the exact videos the owner watched are shown.
 */
export function playlistVideos(r: Resource, what: string): { n: number; embed: string }[] {
  const list = new URL(r.url).searchParams.get('list');
  const add = (v: { n: number; id: string }) => ({ n: v.n, embed: `${EMBED}/${v.id}` });
  if (MODE === 'live') return watchedVideos(status[r.id], approvals.links[r.id]?.watchedVideos).map(add);
  const ids = status[r.id]?.videos;
  if (ids) return ids.map((id, i) => ({ n: i + 1, id })).filter((v) => v.id).map(add);
  return Array.from({ length: Number(/(\d+) videos/.exec(what)?.[1] ?? 0) }, (_, i) => ({ n: i + 1, embed: `${EMBED}/videoseries?list=${list}&index=${i + 1}` }));
}
export const EMBED = 'https://www.youtube-nocookie.com/embed';

/** Safety lessons: the version of each, and whether both approvals are there (src/lib/safety.ts). */
const picture = (name: string) => readFileSync(`src/art/${name}.svg`, 'utf8');
export const safety = Object.fromEntries(SAFETY_LESSONS.map((l) => {
  const version = safetyVersion(l, words.gu, words.en, picture);
  return [l.id, { version, ready: safetyReady(l, version, approvals.safety[l.id], approvals.lines, words.gu) }];
}));
/** The lessons of this build. A safety lesson without its approvals is on the test site only. */
export const lessonsShown: Lesson[] = LESSON_LIST.filter((l) => MODE === 'test' || !l.safety || safety[l.id].ready);
export const isShown = (id: string) => lessonsShown.some((l) => l.id === id);
/** The optional steps this build really has. The phone needs to know, so that it never sends a child to a page that is not there. */
export const optionalSteps: string[] = OPTIONAL.filter((s) => (s === 'school' ? linksFor('school').length > 0 : s === 'hand' || isShown(s)));
/** The Explore topics of this build: a topic without a link that may be shown is not there at all. */
export const topicsShown = TOPICS.filter(([id]) => linksFor(`explore-${id}`).length > 0);
