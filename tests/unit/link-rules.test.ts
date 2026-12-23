import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCheck, clearChanged, isApproved, isFresh, isOpenable, laterDate, titleChanged, type Status } from '../../src/lib/link-rules.ts';

const url = 'https://example.org/a';
const base: Status = { checkedUrl: url, lastOpened: '2026-12-23', openedBy: 'file', lastTried: null, result: null, title: 'Gujarati stories', note: '' };

test('a link hides after 35 days', () => {
  assert.equal(isFresh('2026-12-23', '2027-01-27'), true);
  assert.equal(isFresh('2026-12-23', '2027-01-28'), false);
  assert.equal(isFresh(null, '2026-12-24'), false);
  assert.equal(isFresh('2027-05-01', '2026-12-24'), false, 'a date in the future is a mistake, not fresh');
});
test('a phone clock set back does not keep a link alive', () => assert.equal(isFresh('2026-12-23', laterDate('2020-01-01', '2027-03-01')), false));
test('a check of an older address does not count', () => assert.equal(isOpenable('https://example.org/new', base, '2026-12-24'), false));
for (const result of ['moved', 'changed', 'dead', 'not-opened'] as const)
  test(`${result} hides at once`, () => assert.equal(isOpenable(url, { ...base, result }, '2026-12-24'), false));

test('could not check never counts as OK', () => {
  const s = applyCheck(base, { result: 'could-not-check', by: 'auto' }, '2027-01-20');
  assert.equal(s.lastOpened, '2026-12-23'); assert.equal(s.result, 'could-not-check');
  assert.equal(isOpenable(url, s, '2027-01-28'), false);
});
test('could not check never brings a hidden link back', () => {
  for (const result of ['moved', 'changed', 'dead', 'not-opened'] as const) {
    const s = applyCheck({ ...base, result }, { result: 'could-not-check', by: 'auto' }, '2026-12-30');
    assert.equal(s.result, result); assert.equal(isOpenable(url, s, '2026-12-30'), false);
  }
});
test('only the helper clears "not opened"', () => {
  const s: Status = { ...base, result: 'not-opened' };
  assert.equal(applyCheck(s, { result: 'ok', by: 'auto' }, '2026-12-30').result, 'not-opened');
  const h = applyCheck(s, { result: 'ok', by: 'palana' }, '2026-12-30');
  assert.equal(h.result, 'ok'); assert.equal(h.openedBy, 'palana'); assert.equal(h.lastOpened, '2026-12-30');
});
test('an automatic check from abroad never decides about an India-only site, good or bad', () => {
  for (const result of ['ok', 'dead', 'moved', 'changed'] as const) {
    const s = applyCheck(base, { result, by: 'auto' }, '2026-12-30', true);
    assert.equal(s.result, 'could-not-check'); assert.equal(s.lastOpened, base.lastOpened);
  }
  assert.equal(applyCheck(base, { result: 'not-opened', by: 'palana' }, '2026-12-30', true).result, 'not-opened');
});
test('a taken-over site hides, and stays hidden until the owner approves again', () => {
  const s = applyCheck(base, { result: 'ok', title: 'Casino bonus offers', by: 'auto' }, '2026-12-30');
  assert.equal(s.result, 'changed'); assert.equal(s.title, 'Gujarati stories');
  assert.equal(applyCheck(s, { result: 'ok', title: 'Casino bonus offers', by: 'auto' }, '2027-01-02').result, 'changed');
  assert.equal(clearChanged(s, 'New name', '2026-12-29').result, 'changed', 'an approval from before the change does not count');
  assert.equal(clearChanged(s, 'New name', '2026-12-31').result, 'ok');
});
test('small title changes are fine', () => { assert.equal(titleChanged('Gujarati stories - Level 1', 'Stories in Gujarati'), false); assert.equal(titleChanged('કક્કો ગીત', 'કક્કો ગીત નવું'), false); });

const ok = { approvedBy: 'AB', approvedOn: '2026-12-24', approvedUrl: url };
test('approval must be complete and for this exact address', () => {
  const site = { url, kind: 'site' };
  assert.equal(isApproved(site, ok), true);
  assert.equal(isApproved(site, undefined), false);
  assert.equal(isApproved(site, { ...ok, approvedBy: ' ' }), false);
  assert.equal(isApproved(site, { ...ok, approvedUrl: url + 'x' }), false);
});
test('videos must have been watched', () => {
  assert.equal(isApproved({ url, kind: 'youtube-video' }, ok), false);
  assert.equal(isApproved({ url, kind: 'youtube-video' }, { ...ok, watchedOn: '2026-12-24' }), true);
  assert.equal(isApproved({ url, kind: 'youtube-playlist' }, { ...ok, watchedOn: '2026-12-24' }), false);
  assert.equal(isApproved({ url, kind: 'youtube-playlist' }, { ...ok, watchedOn: '2026-12-24', watchedVideos: ['x'] }), true);
});
