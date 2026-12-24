import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL_LESSONS, ALL_LETTERS, BARAKHADI, easierFor, height, isOpen, LETTERS, nextStep, OPTIONAL, placeFor, sinceStage0, STAGE_0, STAGES, stageOf, stageReached, stepsFor, type Child } from '../../src/lib/path.ts';
import { START_GAME } from '../../src/lessons/children/stage-1.ts';
import { cardKeys, cardPictures, lesson, LESSON_LIST, SAFETY_LESSONS } from '../../src/lessons/children/index.ts';
import { SCENES } from '../../src/lessons/scenes.ts';
import { shortest, walk, type Dir } from '../../src/lib/grid.ts';
import { alike, extent, guess, look } from '../../src/lib/learner.ts';
import { answers, average, board, outs, overs, total } from '../../src/lib/score.ts';
import { fixed, loop } from '../fixtures/puzzles.ts';
import { safetyKeys, safetyReady, safetyVersion } from '../../src/lib/safety.ts';
import { schoolCards, STDS } from '../../src/lib/school.ts';
import type { Resource } from '../../src/lib/resource-file.ts';
import { believeNames, judge, judgeYouTube, siteOf, titleOf, type Verdict } from '../../src/lib/link-check.ts';
import { applyHelper, readHelperMessage, writeHelperMessage } from '../../src/lib/helper-result.ts';
import { isOpenable, type Status } from '../../src/lib/link-rules.ts';

test('first letters are in school order', () => assert.deepEqual([...LETTERS], ['ga', 'ma', 'na', 'ja', 'va', 'ra', 'sa', 'da', 'ka', 'ba']));
test('all 35 letters are taught once, and no lesson is in two places', () => {
  assert.equal(new Set(ALL_LETTERS).size, 35);
  assert.equal(new Set(ALL_LESSONS).size, ALL_LESSONS.length);
  for (const l of ALL_LETTERS) assert.ok(ALL_LESSONS.includes(l), l);
});
const STARTS = ['ga', 'words-1', 'stage-2', 'stage-3', 'stage-4'] as const;
test('the starting game has 6 cards and sends every miss somewhere real', () => {
  assert.equal(START_GAME.length, 6);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(placeFor), ['ga', 'ga', 'words-1', 'stage-2', 'stage-3', 'stage-3', 'stage-4']);
  assert.deepEqual(STARTS.map((start) => nextStep({ start, done: [] })), ['ga', 'words-1', 'num-1', 'en-1', 'sci-1']);
});
test('the path always has a next step, nothing is locked for ever, and the kite only goes up', () => {
  // With everything, and as on a live site where no safety lesson is approved and no school link may be shown.
  for (const has of [OPTIONAL, ['me-ask', 'me-again', 'hand']]) for (const start of STARTS) {
    const done: string[] = []; let high = height({ start, done }), sinceZero = 0;
    const all = new Set([...stepsFor(start), ...STAGE_0, 'hand'].filter((s) => !OPTIONAL.includes(s) || has.includes(s)));
    while (done.length < all.size) {
      const step = nextStep({ start, done }, has);
      assert.ok(all.has(step) && !done.includes(step), `${start}: ${step} comes twice or should not be here`);
      if (ALL_LESSONS.includes(step)) assert.ok(isOpen({ start, done }, step), `${start}: ${step} is locked`);
      const zero = (STAGE_0 as readonly string[]).includes(step) || step === 'hand';
      if (zero) sinceZero = 0; else if (step !== 'made') sinceZero++;
      assert.ok(sinceZero <= 3 || [...STAGE_0, 'hand'].filter((s) => has.includes(s)).every((s) => done.includes(s)), `${start}: more than three steps without Stage 0`);
      done.push(step); const h = height({ start, done }); assert.ok(h > high && h < 1); high = h;
    }
    assert.equal(nextStep({ start, done }, has), 'love');
  }
});
test('Stage 0 comes after any three finished things, and a safety lesson approved later still comes', () => {
  assert.equal(nextStep({ start: 'ga', done: ['ga', 'ma', 'na'] }), 'me-ask');
  assert.equal(nextStep({ start: 'stage-4', done: ['school', 'kite'] }), 'sci-1');
  assert.equal(nextStep({ start: 'ga', done: ['ga', 'ma', 'na'] }, ['me-again']), 'me-again');
  assert.equal(sinceStage0(['ga', 'me-ask', 'ma', 'made']), 1);
  const done = [...stepsFor('stage-3'), 'me-ask', 'me-again', 'hand'];
  assert.equal(nextStep({ start: 'stage-3', done }, ['me-ask', 'me-again', 'hand', 'safe-body']), 'safe-body');
});
test('something easier: one place lower, a lesson to do there, and nothing gets locked again', () => {
  for (const [from, to] of [['stage-4', 'stage-3'], ['stage-3', 'stage-2'], ['stage-2', 'words-1'], ['words-1', 'ga']] as const) for (const done of [[], ['en-1'], ['num-1']]) {
    const child: Child = { start: from, done }, down = easierFor(child); assert.equal(down.start, to); assert.equal(down.easier, false); assert.ok(ALL_LESSONS.includes(nextStep(down)), nextStep(down));
    for (const l of ALL_LESSONS) if (isOpen(child, l)) assert.ok(isOpen(down, l), `${from} to ${to}: ${l} was open`);
    assert.ok(isOpen(down, nextStep(down)));
    // Twice down: still everything open that ever was.
    const twice = easierFor(down); for (const l of ALL_LESSONS) if (isOpen(child, l)) assert.ok(isOpen(twice, l), `twice from ${from}: ${l}`);
  }
});
test('Stages 4 to 8: lessons, then something to make, and help with school early', () => {
  for (const n of [4, 5, 6, 7, 8]) assert.equal(STAGES[n].flatMap((g) => g.steps).every((l) => stageOf(l) === String(n)), true, String(n));
  const steps = stepsFor('stage-4');
  for (const [made, before, after] of [['experiment', STAGES[4][0].steps.at(-1)!, 'tool-1'], ['letter', 'tool-2', 'tool-3'], ['game', 'code-6', 'ai-1'], ['teach', STAGES[7][0].steps.at(-1)!, 'next-1']]) assert.ok(steps.indexOf(before) < steps.indexOf(made) && steps.indexOf(made) < steps.indexOf(after), made);
  assert.equal(steps.at(-1), 'plan'); assert.ok(steps.indexOf('school') > 0 && steps.indexOf('school') < 4);
});
test('the arrow puzzles: every one can be solved with the buttons on the screen, and a mended one needs one change', () => {
  let n = 0;
  for (const l of LESSON_LIST) for (const c of l.cards) if (c.type === 'arrows') {
    n++; const where = `${l.id} ${c.from}`, board = { from: c.from, to: c.to, blocks: c.blocks };
    if (c.mode === 'repeat') { assert.ok(loop(board), where); assert.ok(loop(board)!.length < shortest(board)!.length, `${where}: "again" makes nothing shorter`); }
    else if (c.mode === 'fix') { const given = [...c.given!] as Dir[]; assert.equal(walk(board, given).done, false, where); assert.ok(fixed(board, given), where); }
    else assert.ok(shortest(board)!.length <= 7, where);
  }
  assert.ok(n >= 6, String(n));
  assert.equal(shortest({ from: [0, 3], to: [3, 0], blocks: [[0, 2], [1, 3]] }), null);
  assert.deepEqual(walk({ from: [0, 0], to: [3, 0], blocks: [[2, 0]] }, ['R', 'R']), { path: [[0, 0], [1, 0]], done: false, hit: 1 });
  assert.equal(walk({ from: [0, 0], to: [3, 3], blocks: [] }, ['R', 'L'], true).done, false, 'a program that goes round for ever stops');
});
test('Teach the phone: it learns from three drawings of each, and knows nothing before', () => {
  const wob = (k: number, n: number) => Math.sin(k * 12.9 + n * 78.2) * 5;
  const line = (p: number[][], n: number) => [p.flatMap(([x, y], i) => [x * (0.7 + (n % 4) / 12) + 6 + wob(i, n), y * (0.7 + (n % 3) / 10) + 5 + wob(i + 40, n)])];
  const draw: Record<string, (n: number) => number[][]> = {
    ball: (n) => line(Array.from({ length: 25 }, (_, i) => [50 + 38 * Math.cos(i / 4 + n), 50 + 38 * Math.sin(i / 4 + n)]), n),
    kite: (n) => [...line([[50, 5], [90, 45], [50, 92], [10, 45], [50, 5]], n), ...line([[50, 5], [50, 92]], n), ...line([[10, 45], [90, 45]], n)],
    sun: (n) => [...line(Array.from({ length: 25 }, (_, i) => [50 + 20 * Math.cos(i / 4), 50 + 20 * Math.sin(i / 4)]), n), ...Array.from({ length: 8 }, (_, k) => line([[50 + 28 * Math.cos(k * 0.785), 50 + 28 * Math.sin(k * 0.785)], [50 + 46 * Math.cos(k * 0.785), 50 + 46 * Math.sin(k * 0.785)]], n)[0])],
    fish: (n) => line([[95, 25], [70, 50], [40, 72], [8, 50], [40, 28], [70, 50], [95, 78], [95, 25]], n),
    hill: (n) => line([[5, 85], [28, 50], [50, 12], [72, 52], [95, 85], [5, 85]], n),
    moon: (n) => line([[62, 6], [28, 26], [16, 52], [30, 80], [64, 94], [46, 72], [40, 50], [46, 26], [62, 6]], n),
  };
  const names = Object.keys(draw); let right = 0, all = 0;
  for (const a of names) for (const b of names) if (a < b) {
    const seen = [0, 1, 2, 3, 4, 5].map((n): [0 | 1, string] => [(n % 2) as 0 | 1, look(draw[n % 2 ? b : a](n))]);
    for (let n = 6; n < 26; n++) { all++; if (guess(seen, look(draw[n % 2 ? b : a](n))) === n % 2) right++; }
  }
  assert.ok(right / all > 0.9, `${right} of ${all}`);
  // After five right guesses the page says: "Draw it on its side, or only half of it." The phone must really go wrong with those, or the tip is not true.
  let side = 0, half = 0;
  for (const a of names) for (const b of names) if (a < b) {
    const seen = [0, 1, 2, 3, 4, 5].map((n): [0 | 1, string] => [(n % 2) as 0 | 1, look(draw[n % 2 ? b : a](n))]);
    for (let n = 6; n < 26; n++) {
      const strokes = draw[n % 2 ? b : a](n), turned = strokes.map((s) => s.flatMap((_, i) => (i % 2 ? [] : [100 - s[i + 1], s[i]])));
      let left = strokes.reduce((k, s) => k + s.length / 2, 0) / 2; const part = strokes.flatMap((s) => { const n2 = Math.max(0, Math.min(s.length / 2, Math.ceil(left))); left -= n2; return n2 ? [s.slice(0, n2 * 2)] : []; });
      if (guess(seen, look(turned)) !== n % 2) side++; if (guess(seen, look(part)) !== n % 2) half++;
    }
  }
  assert.ok(side / all > 0.15 && half / all > 0.15, `on its side ${side}, half ${half} of ${all}`);
  // Place and size do not matter, only the shape. A dot is not a drawing.
  const small = draw.hill(1).map((s) => s.map((v) => v / 2 + 20)); assert.ok(alike(look(small), look(draw.hill(1))) > 0.95);
  assert.ok(extent([[50, 50]]) < 25 && extent(draw.ball(1)) > 25); assert.equal(look([]).length, 256); assert.equal(guess([], look(draw.ball(1))), 0);
});
test('cricket: runs, outs, overs and the average are right, with three different answers to choose from', () => {
  const balls = [1, 4, 0, -1, 2, 6, 1, 1, 0];
  assert.deepEqual([total(balls), outs(balls), board(balls), average(balls), overs(balls).length], [15, 1, '1.3', 7.5, 2]);
  assert.equal(average([]), 0); assert.equal(board([1, 1, 1, 1, 1, 1]), '1.0');
  for (const b of [balls, [], [0], [-1, -1], [6], [1, 1, 1, 1, 1, 1], [4, 0, 0, 0, 0, 0, 0]]) { const a = answers(b); assert.equal(new Set(a).size, 3, String(b)); assert.ok(a.includes(average(b)) && a.every((x) => x >= 0)); }
});
test('the map: a place opens when its first lesson does', () => {
  assert.deepEqual(STARTS.map((start) => stageReached({ start, done: [] })), [1, 1, 2, 3, 4]);
  // On the road to the world, each place opens after the stage before it.
  for (const n of [5, 6, 7, 8]) { const before = ALL_LESSONS.filter((l) => Number(stageOf(l)) < n && Number(stageOf(l)) >= 4 && !OPTIONAL.includes(l)); assert.equal(stageReached({ start: 'stage-4', done: before }), n); assert.equal(stageReached({ start: 'stage-4', done: before.slice(0, -1) }), n - 1); }
  assert.equal(isOpen({ start: 'ga', done: [] }, 'num-1'), false); assert.equal(isOpen({ start: 'ga', done: [] }, 'safe-sad'), true);
});

const words = { gu: JSON.parse(readFileSync('src/i18n/gu.json', 'utf8')) as Record<string, string>, en: JSON.parse(readFileSync('src/i18n/en.json', 'utf8')) as Record<string, string> };
test('every lesson has 6 to 8 cards, ends with a surprise, and all its words and pictures exist', () => {
  for (const l of LESSON_LIST) {
    assert.ok(l.cards.length >= 6 && l.cards.length <= 8, `${l.id}: ${l.cards.length} cards`); assert.equal(l.cards.at(-1)!.type, 'surprise');
    for (const c of l.cards) {
      for (const k of cardKeys(c)) assert.ok(words.gu[k] && words.en[k], `${l.id}: no words for ${k}`);
      const { pics, scenes } = cardPictures(c);
      for (const s of scenes) assert.ok(SCENES[s], `${l.id}: no scene ${s}`);
      for (const p of [l.pic, ...pics]) assert.ok(existsSync(`src/art/${p}.svg`), `${l.id}: no picture ${p}`);
    }
  }
  for (const s of Object.values(SCENES)) for (const p of [s.bg, ...s.on.map(([x]) => x)]) assert.ok(existsSync(`src/art/${p}.svg`), p);
});
test('every lesson of Stages 0 and 4 to 8 has something to say aloud or to do away from the phone', () => {
  // SPEC 11b and 11c promise it. A card to type on the phone is not enough.
  for (const l of LESSON_LIST.filter((x) => /^[04-8]$/.test(stageOf(x.id)))) assert.ok(l.cards.some((c) => ['say', 'speak', 'act'].includes(c.type)), l.id);
});
test('every question has a right answer, and never the same answer twice', () => {
  for (const l of LESSON_LIST) for (const c of l.cards) {
    const where = `${l.id} ${c.type}`;
    if (c.type === 'pick') { assert.ok(c.options.length >= 2 && c.options.some((o) => o.right), where); assert.equal(new Set(c.options.map((o) => o.pic ?? o.key)).size, c.options.length, where); if (c.options.every((o) => o.right)) assert.ok(c.good, where); }
    if (c.type === 'find') {
      assert.equal(new Set([c.letter, ...c.others]).size, 3, where);
      // Short and long i, short and long u, and the two sh letters sound the same, so a child cannot choose between them by ear.
      const sound = (x: string) => (words.gu[`letter.${x}`] ?? x).replace(/િ/g, 'ી').replace(/ુ/g, 'ૂ').replace('ઇ', 'ઈ').replace('ઉ', 'ઊ').replace('ષ', 'શ');
      assert.equal(new Set([c.letter, ...c.others].map(sound)).size, 3, `${where} ${c.letter}: two answers sound the same`);
    }
    if (c.type === 'choose' || c.type === 'read') {
      assert.equal(new Set([c.word, ...c.others]).size, 3, where);
      if (c.type === 'choose') { const starts = (w: string) => (c.inside ? words.gu[`word.${w}`].includes(words.gu[`letter.${c.letter}`]) : words.gu[`word.${w}`].startsWith(words.gu[`letter.${c.letter}`])); assert.ok(starts(c.word), `${where} ${c.word}`); for (const o of c.others) assert.ok(!starts(o), `${where}: ${o} is right too`); }
    }
    if (c.type === 'howmany') assert.equal(new Set([c.n, ...c.others]).size, 3, where);
    if (c.type === 'sum') { const right = c.from + c.change; assert.ok(right > 0 && right <= 20); assert.equal(new Set([right, ...c.others]).size, 3, where); }
  }
});
test('a child is only asked to read words made of letters and signs already taught', () => {
  const known = new Set<string>();
  for (const id of ALL_LESSONS.filter((l) => !(STAGE_0 as readonly string[]).includes(l))) {
    if (ALL_LETTERS.includes(id)) known.add(words.gu[`letter.${id}`]);
    if ((BARAKHADI as readonly string[]).includes(id) && id !== 'bara-all') known.add(words.gu[`letter.k-${id.slice(5)}`].slice(1));
    for (const c of lesson(id).cards) if (c.type === 'read') {
      // Two letters are written with more than one sign. They are taught as one.
      const w = words.gu[`word.${c.word}`]; let rest = w; for (const k of known) if (k.length > 1) rest = rest.replaceAll(k, ''); for (const ch of rest) assert.ok(known.has(ch), `${id}: ${w} uses ${ch} before it is taught`);
    }
  }
});
test('the stories only use letters and signs already taught, or a word the child met with its picture', () => {
  const known = new Set(['અ']), met = new Set<string>();
  for (const id of [...ALL_LETTERS, ...BARAKHADI]) for (const c of lesson(id).cards) {
    if (c.type === 'see') known.add(words.gu[`letter.${c.letter}`]); if (c.type === 'meet') met.add(words.gu[`word.${c.word}`]);
    if (c.type === 'sign') known.add(words.gu[`letter.${c.made}`].slice(1));
  }
  for (const [k, line] of Object.entries(words.gu)) if (/^story\.\d/.test(k)) for (const word of line.split(/[\s.,:!?]+/).filter((w) => w && !met.has(w))) {
    let rest = word; for (const x of known) if (x.length > 1) rest = rest.replaceAll(x, '');
    for (const ch of rest) assert.ok(known.has(ch), `${k}: ${word} uses ${ch === '્' ? 'joined letters' : ch}, which no lesson teaches`);
  }
});
test('numbers are counted in small steps, and the words of an English line can be put in order', () => {
  const seen = new Set<number>();
  for (const l of LESSON_LIST) for (const c of l.cards) {
    if (c.type === 'count') seen.add(c.n);
    if (c.type === 'howmany' && c.n <= 10) assert.ok(c.n <= Math.max(...seen) + 1, `${l.id}: ${c.n}`);
    if (c.type === 'order') { const parts = words.en[c.line].split(' '); assert.ok(parts.length >= 3 && parts.length <= 6, c.line); assert.equal(words.gu[c.line], words.en[c.line], c.line); }
  }
});
test('Help with school: at most 6 cards, and only what fits the class', () => {
  const list: Resource[] = JSON.parse(readFileSync('src/data/resources.json', 'utf8')); const links = list.filter((r) => r.places.includes('school'));
  const ids = (std: number) => { const { cards, exams } = schoolCards(links, std); return [cards.map((c) => c.link.id), exams.map((r) => r.id), cards.map((c) => c.tip)] as const; };
  for (const std of STDS) {
    const { cards, exams } = schoolCards(links, std); assert.ok(cards.length + (exams.length ? 1 : 0) <= 6, String(std)); assert.ok(cards.length >= 3);
    for (const r of [...cards.map((c) => c.link), ...exams]) assert.ok((r.stdMin ?? 1) <= std && (r.stdMax ?? 12) >= std, `${r.id} in ${std}`);
    assert.deepEqual(cards.filter((c) => c.link.account).map((c) => c.link.id), ['g-shala-app'], 'the only other items with an account are on the exams card'); assert.equal(cards.at(-1)!.link.id, 'g-shala-app');
  }
  assert.deepEqual(ids(1), [['gujarati-textbooks-std-1-to-8', 'vande-gujarat', 'khan-academy-gujarati-maths', 'g-shala-app'], [], ['std.1', 'channel.5', 'std.1', undefined]]);
  assert.deepEqual(ids(5)[0], ['gujarati-textbooks-std-1-to-8', 'vande-gujarat', 'khan-academy-india', 'phet-in-gujarati', 'g-shala-app']); assert.deepEqual(ids(5)[1], ['state-examination-board-gujarat', 'navodaya-vidyalaya', 'digital-gujarat']);
  assert.deepEqual(ids(9)[2], ['std.9', 'channel.9', 'std.9', undefined, undefined]); assert.deepEqual(ids(9)[1], ['national-scholarship-portal', 'digital-gujarat']);
  assert.ok(ids(11)[0].includes('khan-academy-india')); assert.ok(ids(12)[1].includes('mysy')); assert.ok(!ids(8)[1].includes('mysy'));
  assert.deepEqual(STDS.filter((std) => ids(std)[1].includes('gseb')), [10, 12], 'the board exams are in Std 10 and 12');
});
test('safety lessons: both approvals, and any change makes the whole lesson a draft again', () => {
  const pic = (n: string) => readFileSync(`src/art/${n}.svg`, 'utf8');
  assert.deepEqual(SAFETY_LESSONS.map((l) => l.id), ['safe-body', 'safe-phone', 'safe-tease', 'safe-sad', 'safe-fake']);
  for (const l of SAFETY_LESSONS) {
    const end = l.cards.at(-2)!; assert.equal(end.type, 'safe'); if (end.type !== 'safe') return;
    // A number that a line names has its button on the same card.
    for (const c of l.cards) for (const k of cardKeys(c)) for (const n of words.gu[k].match(/\d{4,}/g) ?? []) assert.ok(c.type === 'safe' && c.number === n, `${l.id}: no button for ${n}`);
    for (const k of ['safe.all.1', 'safe.all.2', 'safe.all.3']) assert.ok(end.lines.includes(k), `${l.id} must say: not your fault, tell an adult, call`);
    const v = safetyVersion(l, words.gu, words.en, pic), keys = safetyKeys(l);
    const who = { approvedBy: 'TT', approvedOn: '2027-01-02' }, ok = { ...who, role: 'teacher', approvedVersion: v };
    const lines = Object.fromEntries(keys.map((k) => [k, { ...who, approvedText: words.gu[k] }]));
    assert.equal(safetyReady(l, v, ok, lines, words.gu), true);
    for (const wrong of [undefined, { ...ok, role: 'friend' }, { ...ok, approvedBy: ' ' }, { ...ok, approvedOn: 'today' }, { ...ok, approvedVersion: 'old' }]) assert.equal(safetyReady(l, v, wrong, lines, words.gu), false);
    assert.equal(safetyReady(l, v, ok, { ...lines, [keys[0]]: { ...who, approvedText: 'x' } }, words.gu), false);
    assert.notEqual(v, safetyVersion(l, { ...words.gu, [keys[1]]: 'x' }, words.en, pic)); assert.notEqual(v, safetyVersion(l, words.gu, { ...words.en, 'safe.all.3': 'x' }, pic));
    assert.notEqual(v, safetyVersion(l, words.gu, words.en, (n) => `${pic(n)} `)); assert.notEqual(v, safetyVersion({ ...l, cards: l.cards.slice(1) }, words.gu, words.en, pic));
  }
});

const page = { status: 200, permanent: false, title: 'Stories' };
test('link checker: what each answer means', () => {
  const u = 'https://www.example.org/a';
  assert.equal(judge(u, { ...page, finalUrl: u }).result, 'ok');
  assert.equal(judge(u, { ...page, finalUrl: 'https://example.org/a/', permanent: true }).result, 'ok');
  assert.equal(judge('http://example.org/a', { ...page, finalUrl: 'https://example.org/a', permanent: true }).result, 'ok');
  assert.equal(judge(u, { ...page, finalUrl: 'https://example.org/b', permanent: true }).result, 'moved');
  assert.equal(judge(u, { ...page, finalUrl: 'https://other.example.com/a' }).result, 'moved');
  for (const s of [404, 410]) assert.equal(judge(u, { ...page, status: s, finalUrl: u }).result, 'dead');
  for (const s of [401, 403, 429, 500, 503]) assert.equal(judge(u, { ...page, status: s, finalUrl: u }).result, 'could-not-check');
  for (const title of ['Pardon Our Interruption', 'You are being redirected...', 'Access blocked', 'Site under maintenance', '503 Service Unavailable', 'Bad Gateway', 'Just a moment...', 'Client Challenge', 'Attention Required! | Cloudflare', null]) assert.equal(judge(u, { ...page, title, finalUrl: u }).result, 'could-not-check', String(title));
  for (const title of ['This domain is for sale', 'example.org is for sale', 'Account Suspended', 'Parked page']) assert.equal(judge(u, { ...page, title, finalUrl: u }).result, 'dead', title);
  assert.equal(judgeYouTube(200, 'x').result, 'ok'); assert.equal(judgeYouTube(404, null).result, 'dead'); assert.equal(judgeYouTube(500, null).result, 'could-not-check');
  assert.equal(siteOf('gsstb.gujarat.gov.in'), 'gujarat.gov.in'); assert.equal(siteOf('www.example.co.uk'), 'example.co.uk');
  assert.equal(titleOf('<title> A &amp; B\n</title>'), 'A & B');
  assert.equal(titleOf('<title></title><meta content="Real name" property="og:title">'), 'Real name');
  assert.equal(titleOf('<body>nothing</body>'), null);
});
test('link checker: when this computer cannot find names, no link is called dead', () => {
  const ok: Verdict = { result: 'ok', note: '' }, gone: Verdict = { result: 'dead', note: 'x', noName: true }, page404: Verdict = { result: 'dead', note: '404' };
  assert.equal(believeNames([...Array(9).fill(ok), gone])[9].result, 'dead');
  const bad = believeNames([ok, page404, ...Array(8).fill(gone)]);
  assert.equal(bad[1].result, 'dead'); assert.ok(bad.slice(2).every((v) => v.result === 'could-not-check'));
});
test('helper message: read, saved, and refused when anything is strange', () => {
  const list = [{ id: 'a-b', url: 'https://a.example/' }, { id: 'c', url: 'https://c.example/' }];
  const s = (url: string): Status => ({ checkedUrl: url, lastOpened: '2026-12-01', openedBy: 'file', lastTried: null, result: null, title: null, note: '' });
  const line = (day: string, mark: 'opened' | 'not-opened', i: number, url = list[i].url) => ({ day, mark, id: list[i].id, url });
  const sent = [line('2026-12-20', 'opened', 0), line('2026-12-24', 'not-opened', 1)];
  assert.deepEqual(readHelperMessage(writeHelperMessage(sent), list, '2026-12-24'), sent);
  const { status: out } = applyHelper({ 'a-b': s(list[0].url), c: s(list[1].url) }, list, sent);
  assert.equal(out['a-b'].lastOpened, '2026-12-20', 'an old mark keeps its own day'); assert.equal(out['a-b'].openedBy, 'palana'); assert.ok(isOpenable(list[0].url, out['a-b'], '2026-12-25'));
  assert.equal(out.c.result, 'not-opened'); assert.ok(!isOpenable(list[1].url, out.c, '2026-12-25'));
  const old = applyHelper({ c: s(list[1].url) }, list, [line('2026-12-24', 'opened', 1, 'https://old.example/')]);
  assert.equal(old.skipped.length, 1); assert.equal(old.status.c.lastOpened, '2026-12-01', 'a mark for another address does not count');
  const ok = '2026-12-24 opened c https://c.example/';
  for (const bad of ['hello', 'palana-links 1\n2027-06-01 opened c https://c.example/', 'palana-links 1\n2026-12-24 opened nothing https://c.example/', `palana-links 1\n${ok}; rm`, 'palana-links 1', 'palana-links 1\nopened c', `palana-links 1\n${ok}\n${ok}`]) assert.throws(() => readHelperMessage(bad, list, '2026-12-24'), Error, bad);
});
