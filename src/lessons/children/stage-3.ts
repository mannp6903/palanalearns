// Stage 3: English from zero. First words, first sentences, speaking games. No microphone.
import type { Card, Lesson } from './types.ts';

const word = (pic: string, line: string, mean: string): Card => ({ type: 'english', pic, line, mean });
const hear = (line: string, right: string, ...others: [string, string]): Card => ({ type: 'pick', ask: 'do.hearEn', hear: line, options: [{ pic: right, right: true }, ...others.map((pic) => ({ pic }))] });
const read = (line: string, right: string, ...others: [string, string]): Card => ({ type: 'pick', ask: /^en\.(this|i)[A-Z]/.test(line) ? 'do.readEnLine' : 'do.readEnWord', show: line, options: [{ pic: right, right: true }, ...others.map((pic) => ({ pic }))] });
const speak = (line: string, mean: string, how: 'soft' | 'loud' | 'lion', scene: string): Card => ({ type: 'speak', line, mean, how, scene });
const talk = (scene: string, line: string, mean: string): Card => ({ type: 'tell', scene, line, mean });
const order = (line: string, mean: string, pic: string): Card => ({ type: 'order', line, mean, pic });
const act = (line: string, scene: string): Card => ({ type: 'act', line, scene });
const party = (pic: string): Card => ({ type: 'surprise', pic });

export const STAGE3_LESSONS: Lesson[] = [
  { id: 'en-1', pic: 'hello', cards: [talk('hello1', 'en.hello', 'mean.hello'), speak('en.hello', 'mean.hello', 'soft', 'hello1'), talk('hello2', 'en.howAre', 'mean.howAre'), talk('hello1', 'en.iAmFine', 'mean.iAmFine'), speak('en.iAmFine', 'mean.iAmFine', 'lion', 'hello2'), speak('en.thankYou', 'mean.thankYou', 'loud', 'hello1'), act('eng.do.1', 'hello2'), party('popat')] },
  { id: 'en-2', pic: 'biladi', cards: [word('biladi', 'en.cat', 'word.biladi'), word('kutro', 'en.dog', 'word.kutro'), word('batak', 'en.duck', 'word.batak'), hear('en.cat', 'biladi', 'kutro', 'batak'), read('en.dog', 'kutro', 'batak', 'biladi'), word('sinh', 'en.lion', 'pic.sinh'), hear('en.duck', 'batak', 'sinh', 'biladi'), party('kutro')] },
  { id: 'en-3', pic: 'i-book', cards: [word('i-book', 'en.book', 'mean.book'), word('dado', 'en.ball', 'word.dado'), word('pani', 'en.water', 'word.pani'), hear('en.book', 'i-book', 'dado', 'pani'), word('dudh', 'en.milk', 'word.dudh'), read('en.milk', 'dudh', 'pani', 'dado'), read('en.book', 'i-book', 'dudh', 'dado'), party('dado')] },
  { id: 'en-4', pic: 'rang', cards: [word('red', 'en.red', 'mean.red'), word('yellow', 'en.yellow', 'mean.yellow'), word('blue', 'en.blue', 'mean.blue'), hear('en.red', 'red', 'yellow', 'blue'), read('en.blue', 'blue', 'red', 'yellow'), word('n3', 'en.three', 'num.3'), act('eng.do.4', 'counting'), party('rang')] },
  { id: 'en-5', pic: 'kutro', cards: [talk('thisCat', 'en.thisCat', 'mean.thisCat'), order('en.thisCat', 'mean.thisCat', 'biladi'), read('en.thisDog', 'kutro', 'biladi', 'batak'), order('en.thisDog', 'mean.thisDog', 'kutro'), speak('en.thisBall', 'mean.thisBall', 'loud', 'thisBall'), act('eng.do.5', 'pointing'), party('biladi')] },
  { id: 'en-6', pic: 'keri', cards: [talk('likeMango', 'en.iLikeMangoes', 'mean.iLikeMangoes'), order('en.iLikeMangoes', 'mean.iLikeMangoes', 'keri'), read('en.iLikeMilk', 'dudh', 'keri', 'pani'), order('en.iLikeMilk', 'mean.iLikeMilk', 'dudh'), speak('en.iLikeMilk', 'mean.iLikeMilk', 'soft', 'likeMilk'), act('eng.do.6', 'explaining'), party('keri')] },
  { id: 'en-7', pic: 'jump', cards: [word('run', 'en.run', 'mean.run'), word('jump', 'en.jump', 'mean.jump'), word('reads', 'en.read', 'mean.read'), hear('en.jump', 'jump', 'run', 'reads'), order('en.iCanJump', 'mean.iCanJump', 'jump'), read('en.iCanRun', 'run', 'reads', 'jump'), act('eng.do.7', 'jumping'), party('jump')] },
  { id: 'en-8', pic: 'friends', cards: [talk('hello1', 'en.whatLike', 'mean.whatLike'), speak('en.iLikeMangoes', 'mean.iLikeMangoes', 'loud', 'likeMango'), talk('hello2', 'en.canYouJump', 'mean.canYouJump'), speak('en.yesICan', 'mean.yesICan', 'lion', 'jumping'), order('en.iLiveVillage', 'mean.iLiveVillage', 'gaam'), speak('en.iLiveVillage', 'mean.iLiveVillage', 'loud', 'village'), act('eng.do.8', 'hello2'), party('mor')] },
];
