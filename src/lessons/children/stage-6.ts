// Stage 6: from the kite game to Scratch. Coding without a computer: order, repeat, if, find the mistake.
import { act, ask, party, speak, tell } from './make-card.ts';
import type { Card, Lesson, Spot } from './types.ts';

type Map = [from: Spot, to: Spot, ...blocks: Spot[]];
const way = (who: string, goal: string, [from, to, ...blocks]: Map): Card => ({ type: 'arrows', who, goal, from, to, blocks });
const again = (who: string, goal: string, [from, to, ...blocks]: Map): Card => ({ type: 'arrows', who, goal, from, to, blocks, mode: 'repeat' });
const fix = (who: string, goal: string, given: string, [from, to, ...blocks]: Map): Card => ({ type: 'arrows', who, goal, from, to, blocks, mode: 'fix', given });
const english = (pic: string, line: string, mean: string): Card => ({ type: 'english', pic, line, mean });
/** Pictures only, one good answer. */
const which = (line: string, right: string, ...others: string[]): Card => ({ type: 'pick', ask: line, options: [{ pic: right, right: true }, ...others.map((pic) => ({ pic }))] });

export const STAGE6_LESSONS: Lesson[] = [
  { id: 'code-1', pic: 'arrows', cards: [tell('robotRow', 'code.1.1'), ask('code.1.2', ['digHole code.1.2a', '!waterCan code.1.2b', '!fal code.1.2c']),
    way('saslu', 'kamal', [[0, 2], [2, 2]]), way('vandro', 'keri', [[0, 3], [2, 1], [1, 3], [1, 1]]), act('code.1.3', 'robotGame'), party('robot')] },
  { id: 'code-2', pic: 'i-again', cards: [tell('robotAgain', 'code.2.1'), ask('code.2.2', ['jump code.2.2a', '!ek code.2.2b']), ask('code.2.3', ['suraj code.2.3a', 'i-clock code.2.3b', '!ghar code.2.3c']),
    again('kidi', 'gulab', [[0, 0], [3, 0]]), again('kachbo', 'talav', [[0, 3], [3, 0]]), act('code.2.4', 'clapping'), party('bhamardo')] },
  { id: 'code-3', pic: 'chhatri', cards: [tell('ifRain', 'code.3.1'), which('code.3.2', 'keri', 'tametu', 'jamrukh'), which('code.3.3', 'chakli', 'kutro', 'kachbo'),
    ask('code.3.4', ['slowKite code.3.4a', 'cloud code.3.4b', 'i-star code.3.4c'], { good: 'code.3.5' }), act('code.3.6', 'clapping'), party('patang')] },
  { id: 'code-4', pic: 's-lens', cards: [tell('findBug', 'code.4.1'), fix('batak', 'talav', 'RRUR', [[0, 0], [3, 1], [3, 0]]), ask('code.4.2', ['s-lens code.4.2a', '!i-clean code.4.2b']),
    tell('oneChange', 'code.4.3'), fix('undar', 'fal', 'DDLRR', [[0, 0], [3, 2], [1, 1]]), speak('code.4.4', 'findBug', 'lion'), party('s-lens')] },
  { id: 'code-5', pic: 'gameBoard', cards: [tell('gameParts', 'code.5.1'), ask('code.5.2', ['keri code.5.2a', 'ghar code.5.2b', 'patang code.5.2c'], { good: 'code.5.3' }), act('code.5.4', 'gamePaper'),
    act('code.5.5', 'friendPlays'), ask('code.5.6', ['i-make code.5.6a', '!laugh code.5.6b']), way('kutro', 'ghar', [[0, 0], [3, 3], [1, 0], [1, 1], [2, 3], [3, 1]]), party('gameBoard')] },
  { id: 'code-6', pic: 'codeBlocks', cards: [tell('scratchBlocks', 'code.6.1'), tell('threeWords', 'code.6.2'), english('run', 'en.move', 'mean.move'), english('i-again', 'en.repeat', 'mean.repeat'), english('chhatri', 'en.if', 'mean.if'),
    again('biladi', 'dudh', [[0, 0], [3, 3], [1, 0], [2, 1], [3, 2]]), act('code.6.3', 'blocksPaper'), party('codeBlocks')] },
];
