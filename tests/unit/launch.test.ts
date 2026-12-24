// The launch: the owner's switch, the list of what is missing, and the check that the host changes nothing (SPEC section 18b).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { missingPages } from '../../src/lib/built-pages.ts';
import { hostProblems, wayProblems, type Answer, type FileList, type Get } from '../../src/lib/host.ts';
import { isReady, whichSite, writeReady, type Pages } from '../../src/lib/launch.ts';
import { writeFileList } from '../../scripts/file-list.ts';
import { launchReady } from '../../scripts/launch-ready.ts';
import { host, type Trick } from '../fixtures/bad-host.ts';
import { DAY, everythingApproved, everythingOpened, nothingApproved, PLAYLIST, save } from '../fixtures/pretend.ts';

const REPO = 'somebody/palanalearns';
const own: Pages = { build_type: 'workflow', cname: 'palanalearns.com', html_url: 'http://palanalearns.com/' }, free: Pages = { build_type: 'workflow', cname: null, html_url: 'https://somebody.github.io/palanalearns/' };

test('which site: the test site, until the owner says live on our own address', () => {
  assert.deepEqual(whichSite('', null, REPO), { mode: 'test', base: '/palanalearns/', address: '' });
  assert.deepEqual(whichSite('', { ...free, build_type: 'legacy' }, REPO), { mode: 'test', base: '/palanalearns/', address: '' });
  assert.deepEqual(whichSite('', free, REPO), { mode: 'test', base: '/palanalearns/', address: free.html_url });
  assert.deepEqual(whichSite('test', own, REPO), { mode: 'test', base: '/', address: 'https://palanalearns.com/' });
  assert.deepEqual(whichSite(' Live ', own, REPO), { mode: 'live', base: '/', address: 'https://palanalearns.com/' });
});
test('which site: when something is unclear, nothing is published', () => {
  assert.match(JSON.stringify(whichSite('live', free, REPO)), /belongs only on palanalearns\.com/);
  assert.match(JSON.stringify(whichSite('live', { ...own, cname: 'other.example', html_url: 'https://other.example/' }, REPO)), /belongs only on/);
  // The word got lost after the launch: drafts must never take the place of the live site.
  assert.match(JSON.stringify(whichSite('', own, REPO)), /nobody said which site/);
  assert.match(JSON.stringify(whichSite('yes', own, REPO)), /test or live/);
  assert.match(JSON.stringify(whichSite('test', own, REPO, 'live')), /children would see drafts/); assert.ok('mode' in whichSite('test', own, REPO, 'test')); assert.ok('mode' in whichSite('live', own, REPO, 'live'));
});
test('ready to launch: nothing approved is "not yet", and it says what is missing', () => {
  const r = launchReady(DAY, save(nothingApproved()), save(everythingOpened())), text = writeReady(r);
  assert.equal(isReady(r), false); assert.match(text, /Not yet/); assert.match(text, /1098, 14416, 1930/); assert.match(text, /Never make a test call to 112/); assert.match(text, /safe-body/);
  assert.equal(r.better[0].have, 0);
});
test('ready to launch: with all approvals and calls it is yes. One missing call, or one changed line, is "not yet"', () => {
  const calls = Object.fromEntries(['1098', '14416', '1930', '112'].map((n) => [n, { calledOn: DAY }]));
  const all = { ...everythingApproved(), helplines: calls }, status = everythingOpened();
  // A playlist that is approved, but nobody watched a video of it: it stays away, and the list says why.
  assert.match(launchReady(DAY, save(all), save(status)).better[0].note, /2 playlists have no video that somebody watched to the end: .*matra-and-barakhadi/);
  for (const id of [PLAYLIST, 'sameer-60-day-beginner-playlist']) { status[id].videos = ['aaaaaaaaaaa']; all.links[id].watchedVideos = ['1:aaaaaaaaaaa']; }
  const opened = save(status);
  const r = launchReady(DAY, save(all), opened);
  assert.equal(isReady(r), true, writeReady(r)); assert.equal(r.better[0].have, r.better[0].of); assert.equal(r.better[1].have, 5);
  const { 112: _police, ...three } = calls; assert.equal(isReady(launchReady(DAY, save({ ...all, helplines: three }), opened)), false);
  const line = structuredClone(all); line.lines['letter.ma'].approvedText = 'old'; const l = launchReady(DAY, save(line), opened);
  assert.equal(isReady(l), false); assert.match(l.must[0].note, /1 changed after they were approved.*letter\.ma/);
  // 30 days later: every link is still there, but the list warns that they will hide themselves.
  assert.match(launchReady('2027-01-22', save(all), opened).better[0].note, /hide themselves within 14 days/);
});

/** A tiny finished site, and the list of its files. */
function tiny(): { folder: string; list: FileList } {
  const folder = mkdtempSync(join(tmpdir(), 'palana-host-')); mkdirSync(join(folder, 'b'));
  for (const [f, t] of Object.entries({ 'index.html': '<html><body>a</body></html>', 'b/index.html': '<html><body>b</body></html>', '404.html': '<html><body>lost</body></html>', 'x.js': 'let a = 1', 'status.json': '{}', 'p.svg': '<svg/>' })) writeFileSync(join(folder, f), t);
  writeFileList(folder, 'live');
  return { folder, list: JSON.parse(readFileSync(join(folder, 'files.json'), 'utf8')) as FileList };
}
const real: Get = async (url) => { const r = await fetch(url, { redirect: 'manual' }); return { status: r.status, headers: [...r.headers], body: new Uint8Array(await r.arrayBuffer()) }; };
test('the host check: a good host passes, and every bad one is caught', async () => {
  const { folder, list } = tiny(); assert.equal(Object.keys(list.files).length, 6);
  const wrong: Record<Trick, RegExp | null> = { none: null, cookie: /^\/b\/: THE HOST SETS A COOKIE \(__bot\)$/, counter: /^\/b\/: is not the file we made/, lost: /^\/b\/: answers 404$/, soft: /A page that is not there: answers 200/, reports: /the host adds "report-to"/ };
  for (const [trick, expect] of Object.entries(wrong)) {
    const h = await host(folder, trick as Trick);
    try { const p = await hostProblems(real, h.address, list); if (expect) assert.match(p.join('\n'), new RegExp(expect.source, 'm'), trick); else assert.deepEqual(p, []); } finally { h.close(); }
  }
});
test('the host check as the workflow runs it: green for a good host, red for one with a cookie', async () => {
  const { folder } = tiny();
  // In its own process, because a server in this one could not answer while the check runs.
  const run = async (trick: Trick, env: Record<string, string>) => {
    const h = await host(folder, trick);
    try { const { spawn } = await import('node:child_process'); return await new Promise<{ code: number | null; text: string }>((done) => { let text = ''; const p = spawn('node', ['scripts/check-host.ts', h.address], { env: { ...process.env, ...env } }); p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; }); p.on('close', (code) => done({ code, text })); }); } finally { h.close(); }
  };
  const good = await run('none', { EXPECT_SITE: 'live' }); assert.equal(good.code, 0, good.text); assert.match(good.text, /6 files of the live site.*No cookies/);
  const bad = await run('cookie', { EXPECT_SITE: 'live' }); assert.equal(bad.code, 1); assert.match(bad.text, /THE HOST SETS A COOKIE/);
  const other = await run('none', { EXPECT_SITE: 'test' }); assert.equal(other.code, 1); assert.match(other.text, /This is the live site, but the test site belongs here/);
});
test('http and www lead straight to the right address', async () => {
  const to = 'https://palanalearns.com/', say = (table: Record<string, [number, string, string?]>): Get => async (url) => { const [status, location, cookie] = table[url] ?? [500, '']; return { status, headers: [['location', location], ['set-cookie', cookie ?? '']], body: new Uint8Array() } satisfies Answer; };
  assert.deepEqual(await wayProblems(say({ 'http://palanalearns.com/': [301, to], [to]: [200, ''] }), 'http://palanalearns.com/', to), []);
  assert.deepEqual(await wayProblems(say({ 'https://www.palanalearns.com/': [301, to], [to]: [200, ''] }), 'https://www.palanalearns.com/', to), []);
  assert.match((await wayProblems(say({ 'http://palanalearns.com/': [200, ''] }), 'http://palanalearns.com/', to)).join(), /does not lead to/); // "Enforce HTTPS" is off
  assert.match((await wayProblems(say({ 'http://palanalearns.com/': [302, 'https://parking.example/'] }), 'http://palanalearns.com/', to)).join(), /another website/);
  assert.match((await wayProblems(say({ 'http://palanalearns.com/': [301, to, 'id=1'], [to]: [200, ''] }), 'http://palanalearns.com/', to)).join(), /COOKIE/);
});
test('a button that leads to a page that is not there stops the build', () => {
  const there = (f: string) => ['index.html', 'lesson/ga/index.html', 'x.svg'].includes(f);
  assert.deepEqual(missingPages('a', '<a href="/p/"></a><a href="/p/lesson/ga/?x=1#go"></a><img src="/p/x.svg"><a href="#here"></a>', '/p/', there), []);
  assert.match(missingPages('a', '<a href="/p/school/">', '/p/', there).join(), /not there: \/p\/school\//);
  assert.match(missingPages('a', '<a href="/lesson/ga/">', '/p/', there).join(), /not there: \/lesson\/ga\//);
});
test('the workflow: only the owner can switch the live site on, and the host is checked after every publishing', () => {
  const y = readFileSync('.github/workflows/test-site.yml', 'utf8'), copy = readFileSync('docs/test-copy.yml', 'utf8');
  assert.match(y, /WORD: \$\{\{ vars\.PALANA_SITE \}\}/); assert.doesNotMatch(y, /build:live|PALANA_SITE_MODE: live|gh variable/); assert.match(y, /needs: \[site, publish\]\n {4}runs-on: ubuntu-latest\n {4}steps:[\s\S]*check-host\.ts/); assert.match(y, /launch-ready\.ts >> "\$GITHUB_STEP_SUMMARY"/);
  // The copy for later never builds the live site and never writes anything in a project.
  assert.match(copy, /npm run build:test/); assert.doesNotMatch(copy, /live(?! site has)|contents: write|schedule/);
  // GitHub took away the engine of the older ones in September 2026.
  for (const text of [y, copy]) { assert.match(text, /upload-pages-artifact@v5/); assert.match(text, /deploy-pages@v5/); }
});
test('an older version of the live site also hides a link that the owner does not approve any more', () => {
  const yes = everythingApproved(); delete yes.links.scratch; const old = save({}), run = (mode: string) => {
    const p = spawnSync('node', ['scripts/hide-removed.ts', old], { encoding: 'utf8', env: { ...process.env, PALANA_SITE_MODE: mode, PALANA_APPROVALS: save(yes) } }); assert.equal(p.status, 0, p.stderr);
    return JSON.parse(readFileSync(old, 'utf8')) as Record<string, { result: string; note: string }>;
  };
  const live = run('live'); assert.deepEqual([live.scratch.result, live.scratch.note], ['dead', 'Taken out by the owner']); assert.notEqual(live['blockly-games'].note, 'Taken out by the owner');
  const broken = join(mkdtempSync(join(tmpdir(), 'palana-')), 'broken.json'); writeFileSync(broken, '{ "links": { ');
  const p = spawnSync('node', ['scripts/hide-removed.ts', old], { encoding: 'utf8', env: { ...process.env, PALANA_SITE_MODE: 'live', PALANA_APPROVALS: broken } });
  assert.equal(p.status, 0, p.stderr); assert.match(p.stdout, /cannot be read/); assert.ok(Object.values(JSON.parse(readFileSync(old, 'utf8')) as Record<string, { result: string }>).every((s) => s.result === 'dead'));
  assert.notEqual(run('test').scratch.note, 'Taken out by the owner'); // the test site shows links that are not approved, with a label
});
test('the publishing scripts: the word goes in, the right folder and address come out', () => {
  const run = (pages: unknown, WORD: string) => { const p = spawnSync('node', ['scripts/which-site.ts', save(pages)], { encoding: 'utf8', env: { ...process.env, WORD, REPO, GITHUB_OUTPUT: '' } }); return { code: p.status, text: p.stdout }; };
  assert.match(run(null, '').text, /mode: test\nbase: \/palanalearns\/\naddress: -\nlast_good: -\n::notice::/);
  const no = run({ ...own, html_url: 'https://localhost:1/' }, ''); assert.equal(no.code, 1); assert.match(no.text, /::error::.*Nothing was published/);
});
