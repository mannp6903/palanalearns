import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { height, isOpen, LESSONS, LETTERS, nextStep, placeFor, stepsFor } from '../../src/lib/path.ts';
import { cardsFor, START_GAME } from '../../src/lessons/children/stage-1.ts';
import { believeNames, judge, judgeYouTube, siteOf, titleOf, type Verdict } from '../../src/lib/link-check.ts';
import { applyHelper, readHelperMessage, writeHelperMessage } from '../../src/lib/helper-result.ts';
import { isOpenable, type Status } from '../../src/lib/link-rules.ts';

test('first letters are in school order', () => assert.deepEqual([...LETTERS], ['ga', 'ma', 'na', 'ja', 'va', 'ra', 'sa', 'da', 'ka', 'ba']));
test('the starting game has 6 cards and sends every miss somewhere real', () => {
  assert.equal(START_GAME.length, 6);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(placeFor), ['ga', 'ga', 'words-1', 'stage-2', 'stage-3', 'stage-3', 'stage-4']);
  for (let i = 1; i <= 7; i++) { const s = placeFor(i); assert.ok([...LESSONS, 'made', 'kite'].includes(nextStep({ start: s, done: [] }) as never), s); }
});
test('the path always has a next step, nothing is locked for ever, and the kite only goes up', () => {
  for (const start of ['ga', 'words-1', 'stage-2', 'stage-3', 'stage-4'] as const) {
    const done: string[] = []; let high = height({ start, done });
    for (const step of stepsFor(start)) { assert.equal(nextStep({ start, done }), step); assert.ok(step === 'made' || step === 'kite' || isOpen({ start, done }, step)); done.push(step); const h = height({ start, done }); assert.ok(h > high); high = h; }
    assert.equal(high, 1); assert.equal(nextStep({ start, done }), 'kite');
  }
});
test('every letter lesson has 6 to 8 cards, and words use only letters already learned', () => {
  const gu = JSON.parse(readFileSync('src/i18n/gu.json', 'utf8')); const known: string[] = [];
  for (const id of LESSONS) {
    const cards = cardsFor(id); assert.ok(cards.length >= 6 && cards.length <= 8, `${id}: ${cards.length}`); assert.equal(cards.at(-1)!.type, 'surprise');
    if ((LETTERS as readonly string[]).includes(id)) known.push(gu[`letter.${id}`]);
    for (const c of cards) if (c.type === 'read') { const w = gu[`word.${c.word}`]; assert.ok(w, JSON.stringify(c)); for (const ch of w) assert.ok(known.includes(ch), `${id}: ${w} uses ${ch} before it is taught`); }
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
