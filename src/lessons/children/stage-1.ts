// Stage 1: letters, words and barakhadi. Only keys here: all words are in src/i18n/gu.json and en.json.
import type { Card, Lesson } from './types.ts';

interface Letter { word: string; find: [string, string]; choose: [string, string]; read?: [word: string, others: [string, string]]; inside?: true }
const L: Record<string, Letter> = {
  ga: { word: 'galudiyu', find: ['ba', 'ka'], choose: ['magar', 'dado'] },
  ma: { word: 'magar', find: ['ga', 'da'], choose: ['nal', 'batak'] },
  na: { word: 'nal', find: ['ma', 'ja'], choose: ['galudiyu', 'kabutar'], read: ['mag', ['dado', 'saslu']] },
  ja: { word: 'jamrukh', find: ['na', 'ga'], choose: ['vahan', 'magar'], read: ['jag', ['kabutar', 'galudiyu']] },
  va: { word: 'vahan', find: ['ja', 'ma'], choose: ['ramakda', 'nal'], read: ['van', ['bas', 'dado']] },
  ra: { word: 'ramakda', find: ['va', 'na'], choose: ['saslu', 'jamrukh'], read: ['ram', ['nal', 'vahan']] },
  sa: { word: 'saslu', find: ['ra', 'ga'], choose: ['dado', 'vahan'], read: ['ras', ['jag', 'magar']] },
  da: { word: 'dado', find: ['sa', 'va'], choose: ['kabutar', 'vahan'], read: ['das', ['nav', 'mag']] },
  ka: { word: 'kabutar', find: ['da', 'ra'], choose: ['batak', 'saslu'], read: ['garam', ['ras', 'van']] },
  ba: { word: 'batak', find: ['ka', 'sa'], choose: ['galudiyu', 'jamrukh'], read: ['bas', ['vahan', 'nagar']] },
  a: { word: 'ananas', find: ['ja', 'da'], choose: ['batak', 'magar'], read: ['ajgar', ['magar', 'nagar']] },
  chha: { word: 'chhatri', find: ['ga', 'ka'], choose: ['ananas', 'dado'] },
  pa: { word: 'patang', find: ['va', 'ma'], choose: ['chhatri', 'kabutar'], read: ['pag', ['jag', 'mag']] },
  dda: { word: 'dol', find: ['da', 'ka'], choose: ['patang', 'saslu'], read: ['vad', ['nav', 'pag']] },
  ta: { word: 'tarbuch', find: ['na', 'dda'], choose: ['dol', 'chhatri'], read: ['chhat', ['vad', 'bas']] },
  nna: { word: 'haran', find: ['sa', 'ja'], choose: ['magar', 'tarbuch'], read: ['pavan', ['chhat', 'magar']], inside: true },
  la: { word: 'lakhoti', find: ['ta', 'na'], choose: ['patang', 'dol'], read: ['lasan', ['bas', 'pag']] },
  tta: { word: 'tametu', find: ['da', 'dda'], choose: ['chhatri', 'lakhoti'], read: ['batan', ['vad', 'lasan']] },
  cha: { word: 'chakli', find: ['ja', 'ra'], choose: ['tametu', 'patang'] },
  kha: { word: 'khataro', find: ['ga', 'sa'], choose: ['chakli', 'tametu'], read: ['nakh', ['pag', 'batan']] },
  gha: { word: 'ghar', find: ['da', 'ja'], choose: ['khataro', 'lakhoti'], read: ['ghar', ['nakh', 'vad']] },
  dha: { word: 'dhodh', find: ['gha', 'da'], choose: ['ghar', 'chakli'], read: ['madh', ['jag', 'nakh']] },
  ha: { word: 'hathi', find: ['da', 'dha'], choose: ['dhodh', 'patang'], read: ['haran', ['magar', 'batan']] },
  ya: { word: 'yaan', find: ['pa', 'va'], choose: ['hathi', 'khataro'] },
  lla: { word: 'fal', find: ['la', 'ka'], choose: ['yaan', 'tarbuch'], read: ['nal', ['lasan', 'ghar']], inside: true },
  sha: { word: 'shala', find: ['ha', 'va'], choose: ['hathi', 'yaan'], read: ['jal', ['madh', 'ghar']] },
  pha: { word: 'fuggo', find: ['ka', 'da'], choose: ['shala', 'dhodh'], read: ['fal', ['jal', 'vad']] },
  bha: { word: 'bhamardo', find: ['la', 'sa'], choose: ['fuggo', 'shala'] },
  tha: { word: 'thali', find: ['ya', 'ha'], choose: ['bhamardo', 'hathi'], read: ['thad', ['fal', 'nakh']] },
  jha: { word: 'zaad', find: ['na', 'ja'], choose: ['thali', 'fuggo'] },
  ttha: { word: 'thandu', find: ['ra', 'tta'], choose: ['zaad', 'bhamardo'] },
  ddha: { word: 'dhol', find: ['da', 'ttha'], choose: ['thandu', 'zaad'] },
  ssa: { word: 'shatkon', find: ['pa', 'sa'], choose: ['dhol', 'thali'] },
  ksha: { word: 'riksha', find: ['ka', 'ssa'], choose: ['dhol', 'thali'], inside: true },
  gna: { word: 'gnan', find: ['ja', 'ksha'], choose: ['riksha', 'dhol'] },
};
const read = (word: string, ...others: [string, string]): Card => ({ type: 'read', word, others });
const memory = (letter: string): Card => ({ type: 'memory', letter });
const letterLesson = (id: string): Card[] => {
  const l = L[id];
  return [
    { type: 'meet', word: l.word }, { type: 'see', letter: id, word: l.word }, { type: 'trace', letter: id },
    { type: 'find', letter: id, others: l.find }, { type: 'choose', letter: id, word: l.word, others: l.choose, ...(l.inside ? { inside: true as const } : {}) },
    { type: 'say', letter: id, word: l.word }, ...(l.read ? [read(l.read[0], ...l.read[1])] : []),
    { type: 'surprise', pic: l.word },
  ];
};
const WORDS: Record<string, Card[]> = {
  'words-1': [read('mag', 'batak', 'dado'), memory('ga'), read('jag', 'mag', 'batak'), memory('ma'), memory('na'), { type: 'surprise', pic: 'jag' }],
  'words-2': [read('van', 'nagar', 'nal'), read('ram', 'ras', 'saslu'), memory('ra'), read('nav', 'das', 'van'), read('das', 'nav', 'ras'), memory('sa'), { type: 'surprise', pic: 'ram' }],
  'words-3': [read('magar', 'nagar', 'saslu'), read('nagar', 'magar', 'garam'), memory('va'), read('garam', 'ras', 'nagar'), read('saras', 'das', 'mag'), { type: 'surprise', pic: 'magar' }],
  'words-4': [read('bas', 'ras', 'das'), memory('ba'), read('ras', 'bas', 'jag'), memory('ka'), read('nagar', 'bas', 'van'), { type: 'surprise', pic: 'bas' }],
  'words-5': [read('pag', 'jag', 'nav'), memory('pa'), read('chhat', 'pag', 'das'), memory('ta'), read('vad', 'bas', 'chhat'), read('ajgar', 'nagar', 'magar'), { type: 'surprise', pic: 'ajgar' }],
  'words-6': [read('batan', 'nakh', 'pavan'), memory('la'), read('madh', 'mag', 'batan'), memory('gha'), read('nakh', 'lasan', 'madh'), read('lasan', 'batan', 'ras'), { type: 'surprise', pic: 'madh' }],
  'words-7': [read('haran', 'nagar', 'batan'), memory('ha'), read('jal', 'fal', 'jag'), memory('pha'), read('fal', 'jal', 'nakh'), read('batak', 'bas', 'nakh'), { type: 'surprise', pic: 'haran' }],
  'words-8': [read('thad', 'vad', 'fal'), memory('tha'), read('haran', 'ajgar', 'batan'), memory('jha'), read('lasan', 'thad', 'madh'), { type: 'surprise', pic: 'zaad' }],
};

/**
 * Barakhadi, one sign at a time, always on the same first letter. Then the vowel that belongs to the sign.
 * Short and long i sound the same in everyday Gujarati, and so do short and long u, so "listen and tap" never offers both.
 */
interface Sign { sign: string; word: string; find: [string, string, string]; read?: [string, [string, string]]; vowel: string; vowelWord?: string }
const B: Record<string, Sign> = {
  'bara-aa': { sign: 'aa', word: 'kan', find: ['g-aa', 'ga', 'm-aa'], read: ['pan', ['kan', 'fal']], vowel: 'v-aa', vowelWord: 'aankh' },
  'bara-i': { sign: 'i', word: 'kiran', find: ['n-i', 'na', 'n-aa'], read: ['riksha', ['kiran', 'pan']], vowel: 'v-i', vowelWord: 'istri' },
  'bara-ii': { sign: 'ii', word: 'kidi', find: ['m-ii', 'ma', 'm-aa'], read: ['biladi', ['kidi', 'riksha']], vowel: 'v-ii', vowelWord: 'int' },
  'bara-u': { sign: 'u', word: 'kulfi', find: ['g-u', 'ga', 'g-ii'], read: ['gulab', ['kulfi', 'biladi']], vowel: 'v-u', vowelWord: 'undar' },
  'bara-uu': { sign: 'uu', word: 'kutro', find: ['m-uu', 'm-aa', 'm-ii'], read: ['dudh', ['gulab', 'pan']], vowel: 'v-uu', vowelWord: 'unt' },
  'bara-e': { sign: 'e', word: 'keri', find: ['n-e', 'na', 'n-uu'], read: ['khetar', ['keri', 'dudh']], vowel: 'v-e', vowelWord: 'ek' },
  'bara-ai': { sign: 'ai', word: 'paisa', find: ['m-ai', 'm-e', 'm-aa'], read: ['paisa', ['khetar', 'dudh']], vowel: 'v-ai' },
  'bara-o': { sign: 'o', word: 'koyal', find: ['g-o', 'g-aa', 'g-ai'], read: ['mor', ['koyal', 'kidi']], vowel: 'v-o', vowelWord: 'oshiku' },
  'bara-au': { sign: 'au', word: 'chaud', find: ['n-au', 'n-o', 'n-ai'], read: ['chaud', ['das', 'mor']], vowel: 'v-au' },
  'bara-an': { sign: 'an', word: 'kampas', find: ['m-an', 'ma', 'm-aa'], read: ['rang', ['mor', 'kampas']], vowel: 'v-an', vowelWord: 'angutho' },
};
const signLesson = ({ sign, word, find, read: r, vowel, vowelWord }: Sign): Card[] => [
  { type: 'meet', word }, { type: 'sign', base: 'ka', made: `k-${sign}` }, { type: 'trace', letter: `k-${sign}` },
  { type: 'chart', ask: 'do.tapAll', letters: ['k', 'g', 'm', 'n'].map((x) => `${x}-${sign}`) },
  { type: 'find', letter: find[0], others: [find[1], find[2]] }, ...(r ? [read(r[0], ...r[1])] : []),
  { type: 'see', letter: vowel, ...(vowelWord ? { word: vowelWord } : {}) }, { type: 'surprise', pic: vowelWord ?? word },
];
const SIGNS = Object.values(B).map((b) => b.sign);
const ALL: Card[] = [
  { type: 'chart', ask: 'do.tapAll', letters: ['ka', ...SIGNS.map((s) => `k-${s}`), 'k-ah'] },
  { type: 'chart', ask: 'do.tapAll', letters: ['a', ...Object.values(B).map((b) => b.vowel)] },
  { type: 'find', letter: 'k-o', others: ['k-au', 'k-e'] }, read('suraj', 'chaud', 'gulab'),
  { type: 'find', letter: 'k-u', others: ['k-aa', 'k-i'] }, read('pani', 'pan', 'paisa'), { type: 'surprise', pic: 'suraj' },
];

const cards = (id: string): Card[] => (id in L ? letterLesson(id) : id in B ? signLesson(B[id]) : id === 'bara-all' ? ALL : WORDS[id]);
const pic = (id: string): string => L[id]?.word ?? B[id]?.word ?? (cards(id).at(-1) as { pic: string }).pic;
export const stage1 = (id: string): Lesson => ({ id, pic: pic(id), cards: cards(id) });

/** The starting game: at most 6 cards, from hearing to reading an English sentence. */
export interface GameCard { ask: string; hear?: string; show?: string; right: string; others: [string, string]; letters?: boolean }
export const START_GAME: GameCard[] = [
  { ask: 'do.tapPic', hear: 'word.magar', right: 'magar', others: ['saslu', 'dado'] },
  { ask: 'do.tapLetter', hear: 'letter.ga', right: 'ga', others: ['na', 'ka'], letters: true },
  { ask: 'do.readWord', show: 'word.bas', right: 'bas', others: ['batak', 'nal'] },
  { ask: 'do.readLine', show: 'line.magarPani', right: 'magarWater', others: ['magarLand', 'batakWater'] },
  { ask: 'do.readEnWord', show: 'en.ball', right: 'dado', others: ['galudiyu', 'bas'] },
  { ask: 'do.readEnLine', show: 'en.duckWater', right: 'batakWater', others: ['batakLand', 'magarWater'] },
];
