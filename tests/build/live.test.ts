// Builds the live site with pretend approvals, in its own folder, and looks at what came out.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, globSync, readFileSync, rmSync } from 'node:fs';
import { DAY, everythingApproved, everythingOpened, nothingApproved, PLAYLIST, save } from '../fixtures/pretend.ts';
import { isPage, type SavedList } from '../../src/lib/offline.ts';

const made: string[] = [];
// The link checker found three videos in the playlist. The second one is gone.
const opened = everythingOpened(); opened[PLAYLIST].videos = ['aaaaaaaaaaa', '', 'ccccccccccc', 'ddddddddddd'];
const status = save(opened);
after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));
function build(name: string, env: Record<string, string>): Promise<{ code: number | null; text: string; dir: string }> {
  const dir = `.live-${name}`; made.push(dir);
  return new Promise((done) => {
    const p = spawn('node', ['scripts/build.ts', 'live'], { env: { ...process.env, PALANA_OUT: dir, PALANA_TODAY: DAY, PALANA_STATUS: status, ...env } });
    let text = ''; p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; });
    p.on('close', (code) => done({ code, text, dir }));
  });
}
const pages = (dir: string) => globSync(`${dir}/**/*.html`).map((f) => ({ f, html: readFileSync(f, 'utf8') }));
const STORY = 'storyweaver-gujarati-stories';

// Two at a time, so the computer is not overloaded.
test('live builds', { concurrency: 2 }, async (t) => {
  await Promise.all([
    t.test('with nothing approved, the live site cannot be built and says what is missing', async () => {
      const r = await build('empty', { PALANA_APPROVALS: save(nothingApproved()) });
      assert.equal(r.code, 1); assert.match(r.text, /BUILD STOPPED/); assert.match(r.text, /letter\.ga/); assert.match(r.text, /ui\.switch/); assert.equal(existsSync(r.dir), false);
    }),
    t.test('with everything approved it builds, without test labels or the check desk', async () => {
      const a = everythingApproved(); a.links[PLAYLIST].watchedVideos = ['1:aaaaaaaaaaa', '3:otherothero'];
      const r = await build('all', { PALANA_APPROVALS: save(a) });
      assert.equal(r.code, 0, r.text);
      assert.equal(existsSync(`${r.dir}/check`), false); assert.equal(existsSync(`${r.dir}/en/check`), false);
      const all = pages(r.dir); assert.ok(all.length > 60);
      for (const { f, html } of all) { assert.doesNotMatch(html, /class="ribbon"|class="pending"|noindex/, f); }
      assert.ok(existsSync(`${r.dir}/go/${STORY}/index.html`));
      // The list for the host check says that this is the live site, and holds every file.
      const files = JSON.parse(readFileSync(`${r.dir}/files.json`, 'utf8')) as { site: string; files: Record<string, string> }; assert.equal(files.site, 'live'); assert.ok(files.files['sw.js'] && files.files['offline.json'] && files.files['en/index.html']);
      assert.equal(JSON.parse(readFileSync(`${r.dir}/status.json`, 'utf8')).site, 'live');
      assert.match(readFileSync(`${r.dir}/parents/index.html`, 'utf8'), /50,000/);
      assert.match(r.text, /Gujarati recordings approved for the live site: 0 of \d+/);
      // Poster, WhatsApp and home screen: the live address, and no word of the test site.
      for (const l of ['', 'en/']) { const poster = readFileSync(`${r.dir}/${l}poster/index.html`, 'utf8'), parents = readFileSync(`${r.dir}/${l}parents/index.html`, 'utf8'); assert.match(poster, /palanalearns\.com/); assert.doesNotMatch(poster + parents, /not open yet|હજી ખૂલ્યું નથી|localhost|github\.io/); assert.match(parents, /https:\/\/wa\.me\/\?text=[^"]*https%3A%2F%2Fpalanalearns\.com%2F"/); }
      assert.equal(JSON.parse(readFileSync(`${r.dir}/manifest.webmanifest`, 'utf8')).name, 'પલાણા શીખે');
      // What a phone saves is exactly what is there, without the pages before an outside link.
      const saved = JSON.parse(readFileSync(`${r.dir}/offline.json`, 'utf8')) as SavedList;
      assert.deepEqual([...Object.keys(saved.gu), ...Object.keys(saved.en)].filter(isPage).map((p) => `${r.dir}/${p}index.html`).sort(), all.map((x) => x.f).filter((f) => !/\/go\/|\/404\.html$/.test(f)).sort());
      // Only the exact videos somebody watched. Number 3 was swapped for another video after that, and nobody watched number 4.
      const list = readFileSync(`${r.dir}/go/${PLAYLIST}/index.html`, 'utf8');
      assert.deepEqual([...list.matchAll(/data-video="([^"]+)"/g)].map((m) => m[1]), ['https://www.youtube-nocookie.com/embed/aaaaaaaaaaa']);
    }),
    t.test('a link the owner did not approve, or approved with another address, is nowhere on the live site', async () => {
      const a = everythingApproved(); delete a.links[STORY]; delete a.links['indian-sign-language-centre']; a.links['read-along-by-google-app'].approvedUrl = `x${a.links['read-along-by-google-app'].approvedUrl}`; a.facts = {}; // the quick way in docs/launch-checklist.md
      const r = await build('some', { PALANA_APPROVALS: save(a) });
      assert.equal(r.code, 0, r.text);
      for (const id of [STORY, 'read-along-by-google-app']) {
        assert.equal(existsSync(`${r.dir}/go/${id}`), false, id);
        for (const { f, html } of pages(r.dir)) assert.ok(!html.includes(id), `${f} still has ${id}`);
      }
      // A page that was saved on a phone earlier may still have the link. The small file with the link results tells it to hide it.
      const news = JSON.parse(readFileSync(`${r.dir}/status.json`, 'utf8')) as { links: Record<string, [string, 0 | 1]> };
      for (const id of [STORY, 'read-along-by-google-app', 'indian-sign-language-centre']) assert.equal(news.links[id]?.[1] ?? 0, 0, id);
      assert.equal(news.links.scratch[1], 1);
      // A topic whose only link is not approved is not there at all.
      assert.equal(existsSync(`${r.dir}/explore/signs`), false); assert.ok(existsSync(`${r.dir}/explore/stories/index.html`)); assert.doesNotMatch(readFileSync(`${r.dir}/explore/index.html`, 'utf8'), /explore\/signs/);
      assert.doesNotMatch(readFileSync(`${r.dir}/parents/index.html`, 'utf8'), /50,000|25,000/);
      assert.match(readFileSync(`${r.dir}/help/index.html`, 'utf8'), /tel:1098/);
    }),
    t.test('a safety lesson needs a teacher or health worker for exactly this version, and a native speaker for every line', async () => {
      const a = everythingApproved();
      delete a.safety['safe-body']; a.safety['safe-phone'].approvedVersion = 'old'; a.lines['safe.tease.1'].approvedText = 'જૂનું';
      const r = await build('safety', { PALANA_APPROVALS: save(a) });
      assert.equal(r.code, 0, r.text);
      for (const id of ['safe-body', 'safe-phone', 'safe-tease']) {
        assert.equal(existsSync(`${r.dir}/lesson/${id}`), false, id);
        for (const { f, html } of pages(r.dir)) assert.ok(!html.includes(id), `${f} still has ${id}`);
        assert.ok(!readFileSync(`${r.dir}/offline.json`, 'utf8').includes(id), `a phone would save ${id}`);
      }
      assert.ok(existsSync(`${r.dir}/lesson/safe-sad/index.html`)); assert.ok(existsSync(`${r.dir}/lesson/me-ask/index.html`));
    }),
    t.test('an older version, published again, loses everything that the owner took back since then', async () => {
      const old = everythingApproved(), now = structuredClone(old); old.links[PLAYLIST].watchedVideos = ['1:aaaaaaaaaaa', '3:ccccccccccc']; now.links[PLAYLIST].watchedVideos = ['3:ccccccccccc'];
      delete now.safety['safe-body']; now.facts = {}; delete now.lines['letter.ma']; // one normal line waits, which is why the older version is built
      const r = await build('older', { PALANA_APPROVALS: save(old), PALANA_NEWEST_APPROVALS: save(now) });
      assert.equal(r.code, 0, r.text); assert.equal(existsSync(`${r.dir}/lesson/safe-body`), false); assert.ok(existsSync(`${r.dir}/lesson/safe-sad/index.html`));
      for (const { f, html } of pages(r.dir)) assert.doesNotMatch(html, /safe-body|50,000|25,000|embed\/aaaaaaaaaaa/, f);
      assert.match(readFileSync(`${r.dir}/go/${PLAYLIST}/index.html`, 'utf8'), /embed\/ccccccccccc/);
    }),
    t.test('a link whose name is not approved stays away, and never stops the site', async () => {
      const a = everythingApproved(); delete a.lines[`link.${STORY}.name`];
      const r = await build('name', { PALANA_APPROVALS: save(a) });
      assert.equal(r.code, 0, r.text); assert.equal(existsSync(`${r.dir}/go/${STORY}`), false);
      for (const { f, html } of pages(r.dir)) assert.ok(!html.includes(STORY), `${f} still has ${STORY}`);
    }),
    t.test('36 days after the last check no outside link is left, and our own lessons are still there', async () => {
      const r = await build('late', { PALANA_APPROVALS: save(everythingApproved()), PALANA_TODAY: '2027-01-28' });
      assert.equal(r.code, 0, r.text); assert.match(r.text, /Links shown: 0 of \d+/);
      assert.equal(existsSync(`${r.dir}/go`), false); assert.ok(existsSync(`${r.dir}/lesson/ma/index.html`));
      // Help with school is only links, so it goes away with them, and no button leads to it.
      assert.equal(existsSync(`${r.dir}/school`), false); for (const { f, html } of pages(r.dir)) assert.doesNotMatch(html, /href="[^"]*(school|explore)\//, f);
      // So does Explore. The projects stay, because they are our own.
      assert.equal(existsSync(`${r.dir}/explore`), false); for (const p of ['love', 'road', 'make/teach', 'stage/8']) assert.ok(existsSync(`${r.dir}/${p}/index.html`), p);
    }),
    t.test('a Gujarati line that changed after it was approved stops the live build', async () => {
      const a = everythingApproved(); a.lines['letter.ma'].approvedText = 'જૂનું';
      const r = await build('line', { PALANA_APPROVALS: save(a) });
      assert.equal(r.code, 1); assert.match(r.text, /letter\.ma/);
    }),
    t.test('pretend approvals can never be used for the folder that is published', async () => {
      for (const PALANA_OUT of ['dist', './dist', 'site-for-tests/../dist', `${process.cwd()}/dist/`]) {
        const r = await build('x', { PALANA_APPROVALS: save(everythingApproved()), PALANA_OUT });
        assert.equal(r.code, 1, PALANA_OUT); assert.match(r.text, /needs its own folder/, PALANA_OUT);
      }
    }),
  ]);
});
