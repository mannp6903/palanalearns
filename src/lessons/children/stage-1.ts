// Stage 1 lessons. Only keys here: all words are in src/i18n/gu.json and en.json.
import { LESSONS } from '../../lib/path.ts';

export type Card =
  | { type: 'meet'; word: string }
  | { type: 'see'; letter: string; word: string }
  | { type: 'trace'; letter: string }
  | { type: 'memory'; letter: string }
  | { type: 'find'; letter: string; others: [string, string] }
  | { type: 'choose'; letter: string; word: string; others: [string, string] }
  | { type: 'say'; letter: string; word: string }
  | { type: 'read'; word: string; others: [string, string] }
  | { type: 'surprise'; pic: string };

interface Letter { word: string; find: [string, string]; choose: [string, string]; read?: [word: string, others: [string, string]] }
const L: Record<string, Letter> = {
  ga: { word: 'galudiyu', find: ['ba', 'ka'], choose: ['magar', 'dado'] },
  ma: { word: 'magar', find: ['ga', 'da'], choose: ['nal', 'batak'] },
  na: { word: 'nal', find: ['ma', 'ja'], choose: ['galudiyu', 'kamal'], read: ['mag', ['dado', 'saslu']] },
  ja: { word: 'jamrukh', find: ['na', 'ga'], choose: ['vahan', 'magar'], read: ['jag', ['kamal', 'galudiyu']] },
  va: { word: 'vahan', find: ['ja', 'ma'], choose: ['ramakda', 'nal'], read: ['van', ['bas', 'dado']] },
  ra: { word: 'ramakda', find: ['va', 'na'], choose: ['saslu', 'jamrukh'], read: ['ram', ['nal', 'vahan']] },
  sa: { word: 'saslu', find: ['ra', 'ga'], choose: ['dado', 'vahan'], read: ['ras', ['jag', 'magar']] },
  da: { word: 'dado', find: ['sa', 'va'], choose: ['kamal', 'ramakda'], read: ['das', ['nav', 'mag']] },
  ka: { word: 'kamal', find: ['da', 'ra'], choose: ['batak', 'saslu'], read: ['garam', ['ras', 'van']] },
  ba: { word: 'batak', find: ['ka', 'sa'], choose: ['galudiyu', 'jamrukh'], read: ['bas', ['vahan', 'nagar']] },
};
const letterLesson = (id: string): Card[] => {
  const l = L[id];
  return [
    { type: 'meet', word: l.word }, { type: 'see', letter: id, word: l.word }, { type: 'trace', letter: id },
    { type: 'find', letter: id, others: l.find }, { type: 'choose', letter: id, word: l.word, others: l.choose },
    { type: 'say', letter: id, word: l.word }, ...(l.read ? [{ type: 'read', word: l.read[0], others: l.read[1] } as Card] : []),
    { type: 'surprise', pic: l.word },
  ];
};
const read = (word: string, ...others: [string, string]): Card => ({ type: 'read', word, others });
const memory = (letter: string): Card => ({ type: 'memory', letter });
const WORDS: Record<string, Card[]> = {
  'words-1': [read('mag', 'jag', 'dado'), memory('ga'), read('jag', 'mag', 'batak'), memory('ma'), memory('na'), { type: 'surprise', pic: 'jag' }],
  'words-2': [read('van', 'nagar', 'nal'), read('ram', 'ras', 'saslu'), memory('ra'), read('nav', 'das', 'van'), read('das', 'nav', 'ras'), memory('sa'), { type: 'surprise', pic: 'ram' }],
  'words-3': [read('magar', 'nagar', 'saslu'), read('nagar', 'magar', 'garam'), memory('va'), read('garam', 'ras', 'nagar'), read('saras', 'das', 'mag'), { type: 'surprise', pic: 'magar' }],
  'words-4': [read('bas', 'ras', 'das'), memory('ba'), read('ras', 'bas', 'jag'), memory('ka'), read('nagar', 'bas', 'van'), { type: 'surprise', pic: 'bas' }],
};
export const cardsFor = (id: string): Card[] => (id in L ? letterLesson(id) : WORDS[id]);
export const pictureOf = (id: string): string => (id in L ? L[id].word : (cardsFor(id).at(-1) as { pic: string }).pic);
export const lessonIds = [...LESSONS];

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
