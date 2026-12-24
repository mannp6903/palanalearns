// Every build rule is broken here on purpose, to prove that it stops the build.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAgainstSource, checkApprovalsShape, checkCodeForWords, checkLiveLines, checkPlaces, factConfirmed, neededLive, shownLinks, type Approvals } from '../../src/lib/rules.ts';
import { isDate } from '../../src/lib/link-rules.ts';
import { differentGujarati, lineApproved, missingWords, recordingApproved, recordingId, spokenLang } from '../../src/lib/words.ts';
import { checkPage, folderProblem } from '../../src/lib/built-pages.ts';
import { behindDoor, type Resource } from '../../src/lib/resource-file.ts';

const md = readFileSync('docs/palana-resources.md', 'utf8');
const real: Resource[] = JSON.parse(readFileSync('src/data/resources.json', 'utf8'));
const copy = (): Resource[] => structuredClone(real);
const get = (l: Resource[], id: string) => { const r = l.find((x) => x.id === id); assert.ok(r, id); return r; };
const none: Approvals = { links: {}, lines: {}, safety: {}, recordings: {}, facts: {}, helplines: {} };

test('the real data passes', () => { assert.deepEqual(checkAgainstSource(real, md), []); assert.deepEqual(checkPlaces(real), []); assert.equal(real.length, 106); });
test('a link that is not in A to O stops the build', () => {
  const l = copy(); get(l, 'scratch').url = 'https://scratch.example/';
  assert.match(checkAgainstSource(l, md)[0], /not in sections A to O/);
});
test('waiting list and never list are not in A to O', () => {
  for (const bad of ['sathee.iitk.ac.in', 'cybercrime.gov.in', 'ck12', 'duolingo', 'khanmigo']) assert.ok(!real.some((r) => r.url.toLowerCase().includes(bad)), bad);
});
test('a hand-changed "account: false" stops the build', () => {
  const l = copy(); get(l, 'mit-app-inventor').account = false;
  assert.match(checkAgainstSource(l, md)[0], /"account" of mit-app-inventor/);
});
test('an item that needs an account cannot be in Stages 0 to 3', () => {
  const l = copy(); get(l, 'g-shala-app').places = ['stage-2'];
  assert.match(checkPlaces(l)[0], /needs an account/);
});
test('18+, teacher and parent items cannot be on child pages', () => {
  for (const id of ['claude-academy', 'canva-for-education', 'ncpcr', 'nios', 'kolibri']) {
    const l = copy(); get(l, id).places = ['stage-7'];
    assert.match(checkPlaces(l).join(), /cannot be on the child page/, id);
  }
});
test('Explore: more than 6 items in a topic, or a topic that does not exist, stops the build', () => {
  const l = copy(); get(l, 'polypad').places.push('explore-stories');
  assert.match(checkPlaces(l).join(), /stories has 7 items, but at most 6/);
  const m = copy(); get(m, 'polypad').places.push('explore-games'); assert.match(checkPlaces(m).join(), /no Explore topic called games/);
  const n = copy(); get(n, 'canva-for-education').places.push('explore-art'); assert.match(checkPlaces(n).join(), /cannot be on the child page/);
});
test('the bigger-children door follows the ages', () => {
  const at = (id: string, area: Parameters<typeof behindDoor>[1]) => behindDoor(get(real, id), area);
  assert.equal(at('read-along-by-google-app', 'stage-1'), false);
  assert.equal(at('gujarati-textbooks-std-1-to-8', 'stage-1'), false);
  assert.equal(at('be-internet-awesome-google', 'stage-0'), true);
  assert.equal(at('vijay-nakiya', 'stage-3'), true);
  assert.equal(at('teachable-machine', 'stage-7'), true);
  assert.equal(at('ai-for-oceans', 'stage-7'), false);
  assert.equal(at('chrome-music-lab', 'explore-art'), false);
  assert.equal(at('teachable-machine', 'explore-ai'), true);
  assert.equal(at('scratch', 'love'), true);
});
test('missing Gujarati or English text stops the build', () => {
  assert.deepEqual(missingWords({ a: 'અ', b: '' }, { a: 'a' }), ['Gujarati missing: b', 'English missing: b']);
});
test('live: an unapproved or changed line stops the build', () => {
  const gu = { 'ui.home': 'ઘર' }, en = { 'ui.home': 'Home' };
  assert.match(checkLiveLines(gu, en, new Set(), none)[0], /Not approved/);
  const old = { ...none, lines: { 'ui.home': { approvedBy: 'AB', approvedOn: '2026-12-24', approvedText: 'જૂનું' } } };
  assert.match(checkLiveLines(gu, en, new Set(), old)[0], /Changed since approval/);
  const good = { ...none, lines: { 'ui.home': { approvedBy: 'AB', approvedOn: '2026-12-24', approvedText: 'ઘર' } } };
  assert.deepEqual(checkLiveLines(gu, en, new Set(), good), []);
});
test('live: Gujarati on the English pages needs approval too', () => {
  const gu = { 'ui.switch': 'English' }, en = { 'ui.switch': 'ગુજરાતી' };
  assert.match(checkLiveLines(gu, en, new Set(), none)[0], /Not approved.*ui\.switch/);
  assert.deepEqual(checkLiveLines(gu, en, new Set(), { ...none, lines: { 'ui.switch': { approvedBy: 'AB', approvedOn: '2026-12-24', approvedText: 'ગુજરાતી' } } }), []);
  assert.equal(differentGujarati({ a: 'ગ' }, { a: 'મ' }).length, 1); assert.deepEqual(differentGujarati({ a: 'ગ' }, { a: 'Ga' }), []);
});
test('a scholarship amount needs a person and a real day', () => {
  for (const f of [undefined, {}, { confirmedBy: '', confirmedOn: '2026-12-24' }, { confirmedBy: 'AB', confirmedOn: 'yes' }, { confirmedBy: 'AB', confirmedOn: '' }]) {
    assert.equal(factConfirmed(f), false, JSON.stringify(f));
    assert.equal(neededLive('fact.x.text', new Set(), { ...none, facts: { x: f } } as unknown as Approvals), false);
  }
  assert.equal(factConfirmed({ confirmedBy: 'AB', confirmedOn: '2026-12-24' }), true);
  assert.match(checkApprovalsShape({ ...none, facts: { x: { confirmedBy: 'AB', confirmedOn: 'yes' } } }, '2027-01-02').join(), /facts x/);
  assert.match(checkApprovalsShape({ ...none, helplines: { 1098: { calledOn: 'yes' } } }, '2027-01-02').join(), /helplines 1098/);
});
test('a recording counts only for its own line and its own file, and Gujarati sounds the same on English pages', () => {
  assert.equal(recordingId('letter.ga', 'ગ'), 'gu/letter.ga'); assert.equal(recordingId('en.ball', 'ball'), 'en/en.ball');
  const a = { approvedBy: 'AB', approvedOn: '2026-12-24', approvedText: 'ગ', approvedFile: 'f1' };
  assert.equal(recordingApproved(a, 'ગ', 'f1'), true); assert.equal(recordingApproved(a, 'મ', 'f1'), false); assert.equal(recordingApproved(a, 'ગ', 'f2'), false); assert.equal(recordingApproved(undefined, 'ગ', 'f1'), false);
});
test('pretend data can never be built into the folder that is published', () => {
  assert.equal(folderProblem('dist', false), null); assert.match(folderProblem('dist', true)!, /own folder/);
  assert.equal(folderProblem('.live-all', true), null); for (const f of ['src', '..', '', 'dist/x', '../dist']) assert.match(folderProblem(f, true)!, /Not a folder/, f);
});
test('live: no link is shown without approval', () => {
  const status = JSON.parse(readFileSync('src/data/link-status.json', 'utf8'));
  assert.equal(shownLinks(real, status, none, '2026-12-24', 'live', { gu: {}, en: {} }).size, 0);
});
test('a day that is not in the calendar, or not here yet, never counts', () => {
  for (const day of ['2026-99-99', '2026-02-31', '2026-1-5', '', undefined]) { assert.equal(isDate(day), false, String(day)); assert.equal(factConfirmed({ confirmedBy: 'AB', confirmedOn: day }), false); }
  assert.equal(isDate('2028-02-29'), true); assert.equal(lineApproved('ગ', { approvedBy: 'AB', approvedOn: '2026-99-99', approvedText: 'ગ' }), false);
  const call = (calledOn: string) => checkApprovalsShape({ ...none, helplines: { 1098: { calledOn } } }, '2026-12-24').join();
  assert.match(call('2099-12-31'), /not in the future/); assert.match(call('2026-12-26'), /not in the future/); assert.equal(call('2026-12-25'), ''); // in Palana the day begins earlier
});
test('typing mistakes in the approvals file are caught', () => {
  assert.match(checkApprovalsShape({ ...none, lines: { a: { approvedBy: 'A Full Name', approvedOn: 'today', approvedText: 'x' } } }, '2027-01-02').join(), /date.*initials/s);
  assert.match(checkApprovalsShape({ ...none, safety: { 'safe-sad': { approvedBy: 'AB', approvedOn: '2027-01-02', role: 'friend', approvedVersion: 'x' } } }, '2027-01-02').join(), /needs a role/);
  assert.deepEqual(checkApprovalsShape({ ...none, safety: { 'safe-sad': { approvedBy: 'AB', approvedOn: '2027-01-02', role: 'teacher', approvedVersion: 'x' } } }, '2027-01-02'), []);
});
test('Gujarati typed into code stops the build', () => assert.equal(checkCodeForWords([{ name: 'x.ts', text: 'const a = "ગ"' }]).length, 1));
test('one language never reads the other', () => { assert.equal(spokenLang('મગર'), 'gu'); assert.equal(spokenLang('ball'), 'en'); });

const allowed = { urls: new Set(['https://ok.example/x']), numbers: new Set(['1098']), words: new Set(['ઘર']) };
test('finished pages: only allowed addresses, numbers and words', () => {
  assert.deepEqual(checkPage('index.html', '<body><a href="https://ok.example/x">ઘર</a><a href="tel:1098">1098</a></body>', allowed), []);
  assert.match(checkPage('i', '<body><img src="https://evil.example/p.gif"></body>', allowed)[0], /address not allowed/);
  assert.match(checkPage('i', '<body><script src="//cdn.example.com/a.js"></script></body>', allowed)[0], /address not allowed/);
  assert.match(checkPage('i', '<body><a href="tel:999">1</a></body>', allowed)[0], /phone number/);
  assert.match(checkPage('i', '<body><p>Coming soon</p></body>', allowed)[0], /not in the word files/);
  assert.match(checkPage('i', '<body><button data-video="https://www.youtube-nocookie.com/embed/aaaaaaaaaaa"></button></body>', allowed)[0], /address not allowed/);
  assert.match(checkPage('i', '<body><form></form></body>', allowed)[0], /form/);
});
