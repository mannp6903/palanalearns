// Stage 5: the phone and the computer as tools. "safe-fake" is a safety lesson: a teacher or health worker must approve it.
import { act, ask, party, speak, tell } from './make-card.ts';
import type { Card, Lesson } from './types.ts';

const type = (pic: string, line: string, mean?: string): Card => ({ type: 'type', pic, line, mean });

export const STAGE5_LESSONS: Lesson[] = [
  { id: 'tool-1', pic: 'keyboard', cards: [tell('phoneType', 'tool.1.1'), tell('phoneGlobe', 'tool.1.2'), type('gaam', 'type.palana'), type('ghar', 'type.gaam'), tell('typeCheck', 'tool.1.3'), act('tool.1.4', 'shopping'), party('keyboard')] },
  { id: 'tool-2', pic: 'i-english', cards: [tell('phoneGlobe', 'tool.2.1'), type('biladi', 'en.cat', 'word.biladi'), type('i-book', 'en.book', 'mean.book'), tell('bigLetter', 'tool.2.2'), type('reads', 'en.can.read', 'mean.can.read'), act('tool.2.3', 'explaining'), party('i-english')] },
  { id: 'tool-3', pic: 's-lens', cards: [tell('searching', 'tool.3.1'), ask('tool.3.2', ['sapling tool.3.2a', '!keri tool.3.2b', '!ask tool.3.2c'], { good: 'tool.3.3' }), tell('searchAgain', 'tool.3.4'),
    ask('tool.3.5', ['cloud tool.3.5a', '!sendphoto tool.3.5b']), tell('threePlaces', 'tool.3.6'), act('tool.3.7', 'searchTogether'), party('s-lens')] },
  { id: 'tool-4', pic: 'i-computer', cards: [tell('computerRoom', 'tool.4.1'), ask('tool.4.2', ['keyboard tool.4.2a', '!mouse tool.4.2b', '!i-computer tool.4.2c']), ask('tool.4.3', ['mouse tool.4.2b', '!keyboard tool.4.2a', '!i-computer tool.4.2c']),
    tell('saving', 'tool.4.4'), ask('tool.4.5', ['copyPaste tool.4.5a', '!keyboard tool.4.5b']), tell('logOut', 'tool.4.6'), act('tool.4.7', 'asking'), party('i-computer')] },
  { id: 'safe-fake', pic: 'fakeMessage', safety: true, cards: [tell('fakePhone', 'safe.fake.1'), ask('safe.fake.2', ['stop safe.fake.2a', '!s-gift safe.fake.2b'], { message: 'safe.fake.2m' }), speak('safe.fake.3', 'fakeSigns', 'loud'),
    ask('safe.fake.4', ['telling safe.fake.4a', '!phoneSend safe.fake.4b'], { message: 'safe.fake.4m', good: 'safe.fake.5' }), ask('safe.fake.6', ['quiet safe.fake.6a', '!phoneSend safe.fake.6b'], { message: 'safe.fake.6m' }),
    { type: 'safe', lines: ['safe.fake.7'], number: '1930', scene: 'telling' }, { type: 'safe', lines: ['safe.all.1', 'safe.all.2', 'safe.all.3'], number: '1098' }, party('i-star')] },
];
