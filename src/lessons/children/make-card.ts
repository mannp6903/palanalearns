// Short ways to write the cards of Stages 4 to 8.
import type { Card, Option } from './types.ts';

/** "picture key" for a good answer, "!picture key" for another one. */
const option = (o: string): Option => { const [pic, key] = o.replace(/^!/, '').split(' '); return { pic, key, ...(o.startsWith('!') ? {} : { right: true }) }; };
export const tell = (scene: string, line: string): Card => ({ type: 'tell', scene, line });
export const ask = (line: string, options: string[], more: { good?: string; scene?: string; message?: string } = {}): Card => ({ type: 'pick', ask: line, options: options.map(option), ...more });
export const act = (line: string, scene: string): Card => ({ type: 'act', line, scene });
export const speak = (line: string, scene: string, how?: 'loud' | 'lion'): Card => ({ type: 'speak', line, scene, how });
export const party = (pic: string): Card => ({ type: 'surprise', pic });
/** A guess is never wrong. The next cards find out. */
export const guess = (line: string, options: string[]): Card => ask(line, options, { good: 'kite.test' });
