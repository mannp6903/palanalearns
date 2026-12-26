// Stage 2: numbers, counting with real things, and short stories. The stories are our own.
import type { Card, Lesson } from './types.ts';

const count = (pic: string, n: number): Card => ({ type: 'count', pic, n });
const how = (pic: string, n: number, ...others: [number, number]): Card => ({ type: 'howmany', pic, n, others });
const sum = (pic: string, from: number, change: number, ...others: [number, number]): Card => ({ type: 'sum', pic, from, change, others });
const find = (n: number, a: number, b: number): Card => ({ type: 'find', letter: `d${n}`, others: [`d${a}`, `d${b}`] });
const trace = (n: number): Card => ({ type: 'trace', letter: `d${n}` });
const act = (line: string, scene: string): Card => ({ type: 'act', line, scene });
const row = (from: number, to: number): Card => ({ type: 'chart', ask: 'do.tapNumbers', letters: Array.from({ length: to - from + 1 }, (_, i) => `d${from + i}`) });
const party = (pic: string): Card => ({ type: 'surprise', pic });

const story = (n: number, pic: string, question: Omit<Extract<Card, { type: 'pick' }>, 'type' | 'ask'>): Card[] => [
  ...Array.from({ length: 5 }, (_, i): Card => ({ type: 'tell', scene: `story${n}-${i + 1}`, line: `story.${n}.${i + 1}` })),
  { type: 'pick', ask: `story.${n}.ask`, ...question }, act('story.readAloud', 'reading'), party(pic),
];
export const STAGE2_LESSONS: Lesson[] = [
  { id: 'num-1', pic: 'n3', cards: [count('dado', 1), count('batak', 2), count('keri', 3), trace(2), find(3, 1, 2), how('fuggo', 2, 1, 3), act('num.do.1', 'counting'), party('keri')] },
  { id: 'num-2', pic: 'n5', cards: [count('jamrukh', 4), count('fuggo', 5), trace(4), trace(5), find(5, 3, 4), how('chakli', 4, 3, 5), act('num.do.2', 'fingers'), party('fuggo')] },
  { id: 'num-3', pic: 'n7', cards: [count('patang', 6), count('tametu', 7), trace(6), trace(7), find(6, 5, 7), how('tametu', 7, 5, 6), act('num.do.3', 'steps'), party('tametu')] },
  { id: 'num-4', pic: 'n10', cards: [count('pan', 8), count('gulab', 9), count('keri', 10), trace(8), find(9, 6, 8), how('pan', 10, 8, 9), row(1, 10), party('gulab')] },
  { id: 'num-5', pic: 'plus', cards: [sum('keri', 2, 1, 2, 4), sum('dado', 2, 2, 3, 5), sum('gulab', 3, 2, 4, 6), act('num.do.5', 'stones'), sum('chakli', 4, 3, 6, 8), act('num.explain', 'explaining'), party('chakli')] },
  { id: 'num-6', pic: 'minus', cards: [sum('fuggo', 3, -1, 1, 3), sum('keri', 5, -2, 2, 4), act('num.do.6', 'stones'), sum('patang', 6, -1, 4, 6), sum('tametu', 7, -3, 3, 5), act('num.explain', 'explaining'), party('patang')] },
  { id: 'num-7', pic: 'n20', cards: [row(11, 20), count('fuggo', 12), find(15, 14, 5), how('batak', 13, 12, 11), find(20, 12, 10), trace(12), act('num.do.7', 'beans'), party('fuggo')] },
  { id: 'story-1', pic: 'hathi', cards: story(1, 'dado', { options: [{ pic: 'talav', right: true }, { pic: 'zaad' }, { pic: 'ghar' }] }) },
  { id: 'story-2', pic: 'kachbo', cards: story(2, 'chhatri', { options: [{ pic: 'biladi', right: true }, { pic: 'sinh' }, { pic: 'mor' }] }) },
  { id: 'story-3', pic: 'vandro', cards: story(3, 'tarbuch', { scene: 'story3-4', options: [{ key: 'digit.3', right: true }, { key: 'digit.2' }, { key: 'digit.5' }] }) },
  { id: 'story-4', pic: 'popat', cards: story(4, 'cloud', { options: [{ pic: 'cloud', right: true }, { pic: 'zaad' }, { pic: 'suraj' }] }) },
];
