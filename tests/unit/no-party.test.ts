// The owner on 26 December 2026: "I don't want to relate to any political party". So no picture and no word of ours is the sign of one of the big parties:
// no lotus, no open raised hand, no broom. (The kite is the site's own theme and the elephant one of eight animals: see docs/review-list.md, section 1.)
// What this file can see: words, names of pictures, the pink flowers that once stood in our lakes, and hands drawn the way we draw them.
// What it cannot see: a new picture that only looks like a sign, and anything inside the baked 3D pictures. A person has to look at those.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { LESSONS, MORE_LESSONS } from '../../src/lib/path.ts';
import { lesson } from '../../src/lessons/children/index.ts';

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = `${dir}/${f}`; return f === '__pycache__' ? [] : statSync(p).isDirectory() ? files(p) : [p]; });
const read = (f: string) => readFileSync(f, 'utf8');
const SIGNS = /lotus|kamal|કમળ|કમલ|broom|સાવરણ|ઝાડુ|પંજો|પંજા/i;

test('no word and no name of a picture or model says lotus or broom', () => {
  const wrong = [...files('src'), ...files('scripts/models')].filter((f) => /\.(ts|astro|json|css|svg|py)$/.test(f)).flatMap((f) => (SIGNS.test(f) ? [f] : read(f).split('\n').flatMap((l, i) => (SIGNS.test(l) ? [`${f}:${i + 1}`] : []))));
  assert.deepEqual(wrong, []);
});
test('no pink flower stands in a lake, drawn or in 3D', () => {
  for (const f of ['talav', 'p-lake', 'bg-lake']) assert.doesNotMatch(read(`src/art/${f}.svg`), /#(F08CB4|F48FB8|EE6FA3|C4125F)/i, f);
  const lake = read('scripts/models/places.py').match(/\ndef lake\(\):[\s\S]*?\n    return p\n/)![0];
  assert.match(lake, /'pad'/); assert.doesNotMatch(lake, /'(blush|pink|lotus)'|flowers\(/);
});
test('no picture has the raised open hand that was once on the Help button', () => {
  // Those hands had fingers made of the same half circle. Three or more of them in one line, side by side: an open hand.
  const open = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].some(([, d]) => (d!.match(/a8 8 0 0 1 16 0/g) ?? []).length >= 3);
  assert.ok(open('<path d="M40 58V28a8 8 0 0 1 16 0v22V20a8 8 0 0 1 16 0v30V26a8 8 0 0 1 16 0v30"/>'), 'this check would see one');
  assert.deepEqual(files('src/art').filter((f) => open(read(f))), []);
});
test('the only open hand, drawn around on paper for "My helping hand", lies on its side', () => {
  assert.match(read('src/art/handPaper.svg'), /<g transform="rotate\(90 60 60\)">/);
});
test('each of the first ten letters is still read in a word of Stage 1', () => {
  const words = JSON.parse(read('src/i18n/gu.json')) as Record<string, string>;
  const answers = [...LESSONS, ...MORE_LESSONS].flatMap((id) => lesson(id).cards).flatMap((c) => (c.type === 'read' ? [words[`word.${c.word}`]!] : []));
  const without = [...'ગમનજવરસદકબ'].filter((l) => !answers.some((w) => new RegExp(`${l}(?!્)`).test(w)));
  assert.deepEqual(without, []);
});
