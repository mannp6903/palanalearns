// Phase 4: what a phone saves, what we give to others, the Thanks page and the weekly check.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import decodeQR from 'qr/decode.js';
import { groupOf, makeList, markOf, pathOf, placeInLine, workerCode, writeOffline } from '../../scripts/offline-list.ts';
import { withoutDates } from '../../src/lib/offline.ts';
import { licenceParts } from '../../src/lib/credits.ts';
import { daysLeft, type Status } from '../../src/lib/link-rules.ts';
import { qrPath } from '../../src/lib/qr.ts';
import { checkCredits, type Credit } from '../../src/lib/rules.ts';
import { LIVE, shareAddress } from '../../src/lib/share.ts';

const read = (f: string) => readFileSync(f, 'utf8');
const words = { gu: JSON.parse(read('src/i18n/gu.json')) as Record<string, string>, en: JSON.parse(read('src/i18n/en.json')) as Record<string, string> };
const made: string[] = []; after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));
function folder(files: Record<string, string | Buffer>) { const d = mkdtempSync(join(tmpdir(), 'palana-')); made.push(d); for (const [f, b] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), b); } return d; }

test('never saved: pages before an outside link, link results, the check desk', () => {
  for (const f of ['go/scratch/index.html', 'en/go/scratch/index.html', 'check/index.html', 'en/check/index.html', 'status.json', 'offline.json', 'sw.js', '404.html', 'audio/list.json']) assert.equal(groupOf(f, 10), null, f);
  assert.deepEqual(['index.html', 'lesson/ga/index.html', 'en/index.html', 'kite.svg', 'audio/gu/letter.ga.m4a', '_astro/a.js'].map((f) => groupOf(f, 10)), ['gu', 'gu', 'en', 'shared', 'sound', 'shared']);
  assert.equal(groupOf('_astro/glb.js', 500_000), 'use', 'Three.js only on a phone that used it');
  for (const f of ['galudiyu.glb', 'bowl.glb']) assert.equal(groupOf(`models/${f}`, 90_000), 'use', `${f}: a lesson model only after it was seen once`);
  assert.equal(groupOf('village/still-phone.webp', 56_000), 'shared', 'the still village is on every phone');
  for (const f of ['still-tall.webp', 'still-wide.webp']) assert.equal(groupOf(`village/${f}`, 120_000), 'gu', `${f}: a phone can be turned without internet too. Saved after the lessons`);
  assert.equal(groupOf('village/land-phone.webp', 20_000), 'shared', 'the field stands at the end of every page');
  for (const f of ['land-wide.webp', 'place-school-phone.webp', 'place-bus-phone.webp']) assert.equal(groupOf(`village/${f}`, 60_000), 'gu', f);
  for (const f of ['tall.glb', 'things.glb', 'animal-mor.glb', 'ground-tall.webp', 'place-school-wide.webp']) assert.equal(groupOf(`village/${f}`, 50_000), 'use', f);
});
test('what a child needs first is saved first', () => {
  const paths = ['credits/', 'lesson/ma/', 'help/', 'explore/science/', '', 'lesson/ga/', 'stage/1/'].sort((a, b) => placeInLine(a) - placeInLine(b));
  assert.deepEqual(paths.slice(0, 2), ['', 'help/']); assert.ok(paths.indexOf('lesson/ga/') < paths.indexOf('lesson/ma/') && paths.indexOf('lesson/ma/') < paths.indexOf('stage/1/')); assert.equal(paths.at(-1), 'credits/');
  assert.equal(placeInLine('en/lesson/ga/'), placeInLine('lesson/ga/')); assert.deepEqual(['index.html', 'lesson/ga/index.html', 'kite.svg'].map(pathOf), ['', 'lesson/ga/', 'kite.svg']);
});
test('the mark of a page forgets only the dates of the weekly check, never the lesson', () => {
  const p = (built: string, opened: string, text: string) => Buffer.from(`<html data-built="${built}"><a data-link="x" data-opened="${opened}">${text}</a></html>`);
  assert.equal(markOf('a/', p('2026-12-23', '2026-12-23', 'one')), markOf('a/', p('2027-01-01', '2026-12-30', 'one')));
  assert.notEqual(markOf('a/', p('2026-12-23', '2026-12-23', 'one')), markOf('a/', p('2026-12-23', '2026-12-23', 'two')));
  assert.equal(withoutDates('<p>data-built</p>'), '<p>data-built</p>'); assert.equal(markOf('x.svg', Buffer.from('a')), createHash('sha256').update('a').digest('hex').slice(0, 12));
});
test('the list holds every file of ours, and recordings come in the order of the lessons', () => {
  const d = folder({ 'index.html': 'home', 'lesson/ga/index.html': 'x audio/gu/b.m4a', 'lesson/ma/index.html': 'x audio/gu/a.m4a', 'en/index.html': 'e', 'go/x/index.html': 'no', 'audio/gu/a.m4a': 'a', 'audio/gu/b.m4a': 'b', 'audio/gu/c.m4a': 'c', 'look.css': 'c' });
  const l = makeList(d); assert.deepEqual([l.shared, l.gu, l.en, l.sound, l.use].map((g) => Object.keys(g)), [['look.css'], ['', 'lesson/ga/', 'lesson/ma/'], [''].map(() => 'en/'), ['audio/gu/b.m4a', 'audio/gu/a.m4a', 'audio/gu/c.m4a'], []]);
  const r = writeOffline(d); assert.equal(r.files, 5); assert.deepEqual(JSON.parse(read(`${d}/offline.json`)), l); assert.ok(existsSync(`${d}/sw.js`));
});
test('the service worker is one file of ours, and names no other website', () => {
  const code = workerCode(); assert.doesNotMatch(code, /^\s*(import|export)\b/m); assert.doesNotMatch(code, /https?:|importScripts|eval\(|document\.cookie/); assert.ok(code.length < 12_000, `${code.length}`);
});
test('the poster and WhatsApp carry the live address, also when the site is built for the test address', () => {
  assert.equal(LIVE, 'https://palanalearns.com/');
  const u = new URL(shareAddress('a & b?')); assert.equal(u.origin + u.pathname, 'https://wa.me/'); assert.equal(u.searchParams.get('text'), `a & b? ${LIVE}`); assert.equal([...u.searchParams].length, 1);
  for (const w of [words.gu, words.en]) assert.equal(`https://${w['give.address']}/`, LIVE);
  // The picture of the square, drawn big and read again.
  const { path, size } = qrPath(LIVE), k = 6, data = new Uint8Array((size * k) ** 2 * 4).fill(255);
  for (const [, x, y, w] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) for (let a = +y * k; a < (+y + 1) * k; a++) for (let b = +x * k; b < (+x + +w) * k; b++) data.fill(0, (a * size * k + b) * 4, (a * size * k + b) * 4 + 3);
  assert.equal(decodeQR({ data, width: size * k, height: size * k }), LIVE);
});
test('Thanks: something of others without maker, licence, words or licence text, or with a link, stops the build', () => {
  const list = JSON.parse(read('src/data/credits.json')) as Credit[]; assert.deepEqual(checkCredits(list, words.gu, existsSync), []);
  const bad = (change: Partial<Credit>) => checkCredits([{ ...list[0], ...change }], words.gu, existsSync).join();
  assert.match(bad({ maker: '' }), /no maker/); assert.match(bad({ licence: ' ' }), /no licence/); assert.match(bad({ address: 'https://threejs.org' }), /plain text/); assert.match(bad({ licenceFile: 'nowhere' }), /not in nowhere/); assert.match(bad({ id: 'other' }), /credit\.other\.what/);
  assert.match(licenceParts(list[0].licenceFile).join('\n'), /^The MIT License\nCopyright[^\n]+\nPermission is hereby granted[^\n]+\nThe above copyright notice[^\n]+\nTHE SOFTWARE/);
});
test('everything that reaches the phone and is not ours is on the Thanks page', () => {
  const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
  // Astro only builds the pages. Whatever else is a real dependency goes to the phone. Vite, a part of Astro, puts a small helper of its own in our code.
  assert.deepEqual([...Object.keys(pkg.dependencies).filter((d) => d !== 'astro'), 'vite'], (JSON.parse(read('src/data/credits.json')) as Credit[]).map((c) => c.id));
  const vite = licenceParts('node_modules/vite/LICENSE.md').join('\n'); assert.match(vite, /MIT License\nCopyright \(c\) 2019-present, VoidZero Inc\. and Vite contributors\nPermission is hereby granted/); assert.doesNotMatch(vite, /bundled|^#/im); assert.ok(vite.length < 1300, `${vite.length}`);
});
test('the link check runs every week by itself, saves the result and builds the site again', () => {
  const y = read('.github/workflows/test-site.yml'), cron = /- cron: '([^']+)'/.exec(y)![1].split(' ');
  assert.equal(cron.length, 5); assert.match(cron[4], /^[0-6]$/); assert.deepEqual(cron.slice(2, 4), ['*', '*']);
  assert.match(y, /"\$EVENT" = schedule/); assert.match(y, /if: github\.event_name == 'schedule' \|\| /, 'GitHub may tell a timer nothing about the project'); assert.match(y, /check-links\.ts --write/); assert.match(y, /needs: links/); assert.match(y, /build-or-last-good\.sh/);
});
test('days left: a link that nobody opens again hides itself after 35 days', () => {
  const s = (x: Partial<Status>): Status => ({ checkedUrl: 'u', lastOpened: '2026-12-23', openedBy: 'auto', lastTried: null, result: 'ok', title: null, note: '', ...x });
  assert.equal(daysLeft('u', s({}), '2026-12-23'), 35); assert.equal(daysLeft('u', s({ result: 'could-not-check' }), '2027-01-27'), 0); assert.equal(daysLeft('u', s({}), '2027-01-28'), null); assert.equal(daysLeft('u', s({ result: 'dead' }), '2026-12-24'), null); assert.equal(daysLeft('other', s({}), '2026-12-24'), null);
});
