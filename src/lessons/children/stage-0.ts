// Stage 0: confidence and safety. The four "safe" lessons are drafts. They need a teacher or health worker
// to approve them, as well as a native speaker, and until then they are left out of the live site.
import type { Card, Lesson } from './types.ts';

/** Every safety lesson ends with the same three lines. A number that a line names has its call button on the same card. */
const end = (own: string | null): Card => ({ type: 'safe', lines: [...(own ? [own] : []), 'safe.all.1', 'safe.all.2', 'safe.all.3'], number: '1098' });
const star: Card = { type: 'surprise', pic: 'i-star' };
const tell = (scene: string, line: string): Card => ({ type: 'tell', scene, line });

export const STAGE0_LESSONS: Lesson[] = [
  { id: 'me-ask', pic: 'ask', cards: [
    tell('asking', 'me.ask.1'), tell('science', 'me.ask.2'),
    { type: 'pick', ask: 'me.ask.3', good: 'me.ask.4', options: [{ pic: 'teacher', key: 'me.ask.3a', right: true }, { pic: 'friends', key: 'me.ask.3b', right: true }, { pic: 'quiet', key: 'me.ask.3c' }] },
    { type: 'speak', line: 'me.ask.5', scene: 'asking' }, { type: 'speak', line: 'me.ask.6', how: 'loud', scene: 'helping' },
    { type: 'act', line: 'me.ask.7', scene: 'asking' }, star,
  ] },
  { id: 'me-again', pic: 'tower', cards: [
    tell('towerFell', 'me.again.1'), tell('climb', 'me.again.2'),
    { type: 'pick', ask: 'me.again.3', good: 'me.again.4', scene: 'towerFell', options: [{ pic: 'tower', key: 'me.again.3a', right: true }, { pic: 'friends', key: 'me.again.3b', right: true }, { pic: 'rest', key: 'me.again.3c', right: true }] },
    { type: 'speak', line: 'me.again.5', how: 'lion', scene: 'climb' }, { type: 'act', line: 'me.again.6', scene: 'oneleg' }, tell('towerUp', 'me.again.7'), star,
  ] },
  { id: 'safe-body', pic: 'stop', safety: true, cards: [
    tell('kidHappy', 'safe.body.1'), tell('stop', 'safe.body.2'), { type: 'speak', line: 'safe.body.3', how: 'loud', scene: 'stop' }, tell('telling', 'safe.body.4'),
    { type: 'pick', ask: 'safe.body.5', scene: 'secret', options: [{ pic: 'telling', key: 'safe.body.5a', right: true }, { pic: 'quiet', key: 'safe.body.5b' }] },
    tell('telling', 'safe.body.6'), end('safe.body.7'), star,
  ] },
  { id: 'safe-phone', pic: 'phone', safety: true, cards: [
    tell('phoneMask', 'safe.phone.1'), tell('phoneAsk', 'safe.phone.2'), { type: 'speak', line: 'safe.phone.3', how: 'loud', scene: 'phoneCode' },
    { type: 'pick', ask: 'safe.phone.4', scene: 'phoneAsk', options: [{ pic: 'telling', key: 'safe.phone.4a', right: true }, { pic: 'sendphoto', key: 'safe.phone.4b' }] },
    tell('meeting', 'safe.phone.5'), tell('telling', 'safe.phone.6'), end(null), star,
  ] },
  { id: 'safe-tease', pic: 'tease', safety: true, cards: [
    tell('teasing', 'safe.tease.1'), { type: 'speak', line: 'safe.tease.2', how: 'loud', scene: 'stop' }, tell('telling', 'safe.tease.3'),
    { type: 'pick', ask: 'safe.tease.4', scene: 'teasing', good: 'safe.tease.5', options: [{ pic: 'teacher', key: 'safe.tease.4a', right: true }, { pic: 'friends', key: 'safe.tease.4b', right: true }, { pic: 'laugh', key: 'safe.tease.4c' }] },
    tell('phoneMask', 'safe.tease.6'), end(null), star,
  ] },
  { id: 'safe-sad', pic: 'sad', safety: true, cards: [
    tell('kidSad', 'safe.sad.1'), tell('telling', 'safe.sad.2'), { type: 'act', line: 'safe.sad.3', scene: 'breathe' },
    { type: 'pick', ask: 'safe.sad.4', good: 'safe.sad.5', options: [{ pic: 'family', key: 'safe.sad.4a', right: true }, { pic: 'teacher', key: 'safe.sad.4b', right: true }, { pic: 'friends', key: 'safe.sad.4c', right: true }] },
    { type: 'safe', scene: 'helping', lines: ['safe.sad.6'], number: '14416' }, end(null), star,
  ] },
];
