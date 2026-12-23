import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCheck, clearChanged, hideRemoved, isApproved, isFresh, isOpenable, laterDate, localDay, titleChanged, type Status } from '../../src/lib/link-rules.ts';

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
test('a taken-over site hides, and stays hidden until the owner approves its new name', () => {
  const s = applyCheck(base, { result: 'ok', title: 'New owner page', by: 'auto' }, '2026-12-30');
  assert.equal(s.result, 'changed'); assert.equal(s.title, 'Gujarati stories'); assert.equal(s.newTitle, 'New owner page');
  assert.equal(applyCheck(s, { result: 'ok', title: 'Gujarati stories', by: 'auto' }, '2027-01-02').result, 'changed');
  assert.equal(applyCheck(s, { result: 'ok', by: 'palana' }, '2027-01-02').result, 'changed', 'the helper cannot clear it');
  const yes = { approvedBy: 'AB', approvedOn: '2027-01-03', approvedUrl: url };
  assert.equal(clearChanged(s, undefined).result, 'changed');
  assert.equal(clearChanged(s, yes).result, 'changed', 'an approval of the old page does not count, whatever its date');
  assert.equal(clearChanged(s, { ...yes, approvedTitle: 'Another name' }).result, 'changed');
  assert.equal(clearChanged(s, { ...yes, approvedTitle: 'New owner page', approvedUrl: 'https://other.example/' }).result, 'changed');
  const cleared = clearChanged(s, { ...yes, approvedTitle: 'New owner page' });
  assert.equal(cleared.title, 'New owner page'); assert.equal(applyCheck(cleared, { result: 'ok', title: 'New owner page', by: 'auto' }, '2027-01-04').result, 'ok');
  assert.equal(applyCheck(cleared, { result: 'ok', title: 'Casino', by: 'auto' }, '2027-01-04').result, 'changed', 'an approval counts for one name only');
});
test('one bad mark never replaces another', () => {
  const changed = applyCheck(base, { result: 'ok', title: 'New owner page', by: 'auto' }, '2026-12-30');
  const both = applyCheck(changed, { result: 'not-opened', by: 'palana' }, '2026-12-31');
  assert.equal(both.result, 'changed'); assert.deepEqual(both.bad, { changed: '2026-12-30', 'not-opened': '2026-12-31' });
  assert.equal(applyCheck(both, { result: 'ok', by: 'palana' }, '2027-01-02').result, 'changed');
  const owner = clearChanged(both, { approvedBy: 'AB', approvedOn: '2027-01-02', approvedUrl: url, approvedTitle: 'New owner page' });
  assert.equal(owner.result, 'not-opened'); assert.equal(isOpenable(url, owner, '2027-01-02'), false);
});
test('moved is cleared only by an automatic opening, dead also by the helper on a later day', () => {
  const moved = applyCheck(base, { result: 'moved', by: 'auto' }, '2026-12-30'), dead = applyCheck(base, { result: 'dead', by: 'auto' }, '2026-12-30');
  assert.equal(applyCheck(moved, { result: 'ok', by: 'palana' }, '2027-01-02').result, 'moved');
  assert.equal(applyCheck(moved, { result: 'ok', by: 'auto' }, '2027-01-02').result, 'ok');
  assert.equal(applyCheck(dead, { result: 'ok', by: 'palana' }, '2026-12-29').result, 'dead', 'the helper opened it before it died');
  assert.equal(applyCheck(dead, { result: 'ok', by: 'palana' }, '2026-12-30').result, 'dead');
  assert.equal(applyCheck(dead, { result: 'ok', by: 'palana' }, '2026-12-31').result, 'ok');
});
test('an old mark from the helper changes nothing that is newer', () => {
  const s: Status = { ...base, lastOpened: '2027-01-10', openedBy: 'auto', result: 'ok' };
  assert.deepEqual(applyCheck(s, { result: 'not-opened', by: 'palana' }, '2027-01-05'), s);
  assert.equal(applyCheck(s, { result: 'ok', by: 'palana' }, '2027-01-05').lastOpened, '2027-01-10');
});
test('small title changes are fine, and small words do not make two pages the same', () => {
  assert.equal(titleChanged('Gujarati stories - Level 1', 'Stories in Gujarati'), false); assert.equal(titleChanged('કક્કો ગીત', 'કક્કો ગીત નવું'), false);
  assert.equal(titleChanged('Free online lessons for the class', 'The best free online offers for you'), true);
  assert.equal(titleChanged('Gujarati stories', 'Gujarati casino stories'), true);
});
test('the last good version hides links that the owner took away or changed', () => {
  const s = hideRemoved({ a: base, b: base, c: base }, [{ id: 'a', url }, { id: 'c', url: url + 'new' }]);
  assert.equal(isOpenable(url, s.a, '2026-12-24'), true); assert.equal(isOpenable(url, s.b, '2026-12-24'), false); assert.equal(isOpenable(url, s.c, '2026-12-24'), false);
});
test('today is always written the same way', () => assert.equal(localDay(new Date(2027, 0, 5, 23, 59)), '2027-01-05'));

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
