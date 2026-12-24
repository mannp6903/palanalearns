// Builds the site and checks the finished pages.   npm run build:test   or   npm run build:live
import { spawnSync } from 'node:child_process';
import { existsSync, globSync, readFileSync, rmSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { relative, resolve } from 'node:path';
import { helplineNumbers, RESOURCE_FILE, sourceProblems } from './check-rules.ts';
import { checkPage, folderProblem, missingPages } from '../src/lib/built-pages.ts';
import { watchedVideos, type Status } from '../src/lib/link-rules.ts';
import { readApprovals } from '../src/lib/approvals.ts';
import { shownLinks, type Credit } from '../src/lib/rules.ts';
import type { Resource } from '../src/lib/resource-file.ts';
import { fingerprint } from '../src/lib/words.ts';
import { licenceParts } from '../src/lib/credits.ts';
import { shareAddress } from '../src/lib/share.ts';
import { writeFileList } from './file-list.ts';
import { recordings } from './launch-ready.ts';
import { writeOffline } from './offline-list.ts';

const mode = process.argv[2] === 'live' ? 'live' : 'test';
const out = relative('.', resolve(process.env.PALANA_OUT ?? 'dist'));
const today = process.env.PALANA_TODAY ?? new Date().toISOString().slice(0, 10);
const approvalsFile = process.env.PALANA_APPROVALS ?? 'src/data/approvals.json';
const statusFile = process.env.PALANA_STATUS ?? 'src/data/link-status.json';
const stop = (title: string, list: string[]): never => { console.error(`\nBUILD STOPPED: ${title}\n- ${list.join('\n- ')}\n`); process.exit(1); };
const wrong = folderProblem(out, !!(process.env.PALANA_APPROVALS || process.env.PALANA_STATUS || process.env.PALANA_TODAY));
if (wrong) stop('wrong folder', [wrong]);

const problems = sourceProblems(mode, today, approvalsFile, statusFile);
if (problems.length) stop(`${problems.length} problems in our files (${mode})`, problems);
console.log(`Build rules (${mode}): all passed`);

rmSync(out, { recursive: true, force: true });
const run = spawnSync('npx', ['astro', 'build'], { env: { ...process.env, PALANA_MODE: mode, PALANA_OUT: `./${out}`, PALANA_TODAY: today, ASTRO_TELEMETRY_DISABLED: '1' }, encoding: 'utf8' });
if (run.status !== 0) { console.error(run.stdout, run.stderr); stop('Astro could not build the pages', ['See above']); }

const read = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
const list = read<Resource[]>('src/data/resources.json'), status = read<Record<string, Status>>(statusFile), approvals = readApprovals(approvalsFile);
const both = [read<Record<string, string>>('src/i18n/gu.json'), read<Record<string, string>>('src/i18n/en.json')];
const shown = shownLinks(list, status, approvals, today, mode, { gu: both[0], en: both[1] });
/** Everything that a phone saves by itself, without the recordings. The Parents page says "about 3 MB" (keep.data). */
const MOST_SAVED = 3.4;
const EMBED = 'https://www.youtube-nocookie.com/embed/';
const urls = new Set<string>();
for (const r of list.filter((x) => shown.has(x.id))) {
  urls.add(r.url);
  const q = new URL(r.url).searchParams;
  if (r.kind === 'youtube-video') urls.add(EMBED + q.get('v'));
  if (r.kind === 'youtube-playlist') {
    if (mode === 'live') for (const v of watchedVideos(status[r.id], approvals.links[r.id].watchedVideos)) urls.add(EMBED + v.id);
    else for (const id of status[r.id].videos ?? []) if (id) urls.add(EMBED + id);
    if (!status[r.id].videos && mode === 'test') for (let i = 1; i <= 60; i++) urls.add(`${EMBED}videoseries?list=${q.get('list')}&index=${i}`);
  }
}
const words = new Set(both.flatMap((w) => Object.values(w)));
// The WhatsApp button: exactly our message with the live address, in each language. Nothing else of WhatsApp is allowed.
for (const w of both) urls.add(shareAddress(w['give.message']));
// Names on the Thanks page belong to other people, so they are not in our word files. They come from the list of credits.
for (const c of read<Credit[]>('src/data/credits.json')) for (const x of [c.title, c.maker, c.licence, c.address, ...licenceParts(c.licenceFile)]) words.add(x);
const bad: string[] = [];
if (mode === 'live') for (const f of globSync(`${out}/audio/**/*.m4a`)) {
  const id = relative(`${out}/audio`, f).replace(/\.m4a$/, '');
  if (approvals.recordings[id]?.approvedFile !== fingerprint(readFileSync(f))) rmSync(f); // a recording nobody approved is not published
}
const saved = writeOffline(out); // after everything else is in its place
const pages = globSync(`${out}/**/*.html`);
for (const file of pages) {
  const name = relative(out, file);
  const desk = /^(en\/)?check\//.test(name);
  bad.push(...checkPage(name, readFileSync(file, 'utf8'), { urls: desk ? new Set(list.map((r) => r.url)) : urls, numbers: helplineNumbers(readFileSync(RESOURCE_FILE, 'utf8')), words }));
}
for (const file of globSync(`${out}/**/*.{js,css,json,svg,webmanifest}`)) bad.push(...checkPage(relative(out, file), readFileSync(file, 'utf8').replace(/>[^<]*</g, '><'), { urls, numbers: new Set(), words }));
// Every button of ours leads to a page that is really there. On the live site many things may be left out.
const base = process.env.PALANA_BASE ?? '/';
for (const f of pages) bad.push(...missingPages(relative(out, f), readFileSync(f, 'utf8'), base, (p) => existsSync(`${out}/${p}`)));
// The 3D village must stay light: no file over 1 MB (SPEC section 18).
for (const f of globSync(`${out}/**/*.{js,glb,gltf,bin}`)) if (statSync(f).size > 1024 * 1024) bad.push(`${relative(out, f)}: ${(statSync(f).size / 1024 / 1024).toFixed(2)} MB, the limit for one file is 1 MB`);
if (mode === 'live') {
  for (const f of pages) if (/not approved|class="pending"|class="ribbon"/i.test(readFileSync(f, 'utf8'))) bad.push(`${relative(out, f)}: shows a test label on the live site`);
  if (existsSync(`${out}/check`)) bad.push('The check desk is on the live site');
}
if (bad.length) stop(`${bad.length} problems in the finished pages`, [...new Set(bad)].slice(0, 60));

/** What the line carries: words and code are packed by the server, pictures are packed already. */
const zip = (f: string) => (f.endsWith('.webp') ? statSync(f).size : gzipSync(readFileSync(f)).length);
const home = readFileSync(`${out}/index.html`, 'utf8');
const parts = [...new Set([...home.matchAll(/(?:src|href)="([^"]+\.(?:js|css|svg|webp))"/g)].map((m) => `${out}/${m[1].slice(base.length)}`))].filter(existsSync);
const follow = parts.filter((f) => f.endsWith('.js')).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/from"\.\/([^"]+\.js)"|import"\.\/([^"]+\.js)"/g)].map((m) => f.replace(/[^/]+$/, '') + (m[1] ?? m[2])));
const kb = [`${out}/index.html`, ...new Set([...parts, ...follow])].reduce((s, f) => s + zip(f), 0) / 1024;
console.log(`Finished pages: ${pages.length} checked, all addresses, numbers and words allowed`);
console.log(`Links shown: ${shown.size} of ${list.filter((r) => r.places.length).length} used in this phase`);
console.log(`Home: ${kb.toFixed(1)} KB sent to the phone (limit 200 KB)`);
console.log(`Without internet: ${saved.files} files are saved on the phone, ${(saved.bytes / 1024 / 1024).toFixed(1)} MB sent once (limit ${MOST_SAVED} MB)`);
if (saved.bytes > MOST_SAVED * 1024 * 1024) stop('Too much to save on a phone', [`${(saved.bytes / 1024 / 1024).toFixed(1)} MB`]);
if (kb > 200) stop('Home is too heavy', [`${kb.toFixed(1)} KB`]);
if (mode === 'live') {
  const rec = recordings(both[0], both[1], shown, approvals);
  console.log(`Gujarati recordings approved for the live site: ${rec.path.have + rec.other.have} of ${rec.path.of + rec.other.of}. On the path: ${rec.path.have} of ${rec.path.of}. Without them, a phone with no Gujarati voice stays silent`);
}
writeFileList(out, mode); // the last file of all: with it, scripts/check-host.ts sees if a host changes anything
console.log(`Ready in ${out}/ (${(globSync(`${out}/**/*`).filter((f) => statSync(f).isFile()).reduce((s, f) => s + statSync(f).size, 0) / 1024 / 1024).toFixed(2)} MB)`);
