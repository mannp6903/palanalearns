// The link checker. Report only:  npm run links     Report and save:  npm run links -- --write
// It runs on GitHub's computers, because this project's coding machine cannot open most of these sites.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import type { Resource } from '../src/lib/resource-file.ts';
import { applyCheck, clearChanged, daysLeft, type Status } from '../src/lib/link-rules.ts';
import { believeNames, judge, judgeYouTube, titleOf, type Verdict } from '../src/lib/link-check.ts';

const write = process.argv.includes('--write');
const today = new Date().toISOString().slice(0, 10);
const list: Resource[] = JSON.parse(readFileSync('src/data/resources.json', 'utf8'));
const status: Record<string, Status> = JSON.parse(readFileSync('src/data/link-status.json', 'utf8'));
const approvals = JSON.parse(readFileSync('src/data/approvals.json', 'utf8'));
const UA = 'Mozilla/5.0 (compatible; link-check/1.0)';

const get = (url: string, follow: RequestRedirect) => fetch(url, { redirect: follow, signal: AbortSignal.timeout(15_000), headers: { 'user-agent': UA, accept: 'text/html,*/*', 'accept-language': 'en,gu;q=0.8' } });

async function page(url: string): Promise<Verdict> {
  let at = url, permanent = false;
  for (let hop = 0; hop < 8; hop++) {
    const r = await get(at, 'manual');
    const to = r.headers.get('location');
    if (r.status >= 300 && r.status < 400 && to) { if ([301, 308].includes(r.status)) permanent = true; await r.body?.cancel(); at = new URL(to, at).href; continue; }
    const html = r.headers.get('content-type')?.includes('html') ? await r.text() : (await r.body?.cancel(), '');
    return judge(url, { status: r.status, finalUrl: at, permanent, title: titleOf(html) });
  }
  return { result: 'could-not-check', note: 'Too many redirects' };
}
async function oembed(url: string): Promise<Verdict> {
  const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, 'follow');
  const body = await r.text();
  let title: string | null = null;
  try { title = JSON.parse(body).title ?? null; } catch { /* not JSON */ }
  return judgeYouTube(r.status, title);
}
async function playlist(r: Resource, s: Status): Promise<string[] | undefined> {
  const id = new URL(r.url).searchParams.get('list');
  const feed = await get(`https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`, 'follow');
  if (feed.status !== 200) return s.videos;
  const ids = [...(await feed.text()).matchAll(/<yt:videoId>([\w-]{11})<\/yt:videoId>/g)].map((m) => m[1]);
  return Promise.all(ids.map(async (v) => ((await oembed(`https://www.youtube.com/watch?v=${v}`)).result === 'dead' ? '' : v)));
}
function broken(e: unknown): Verdict {
  const err = e as Error & { cause?: { code?: string; message?: string } };
  const code = err.cause?.code ?? err.name;
  if (code === 'ENOTFOUND') return { result: 'dead', note: 'The site name does not exist', noName: true };
  return { result: 'could-not-check', note: `${code}: ${(err.cause?.message ?? err.message).slice(0, 70)}` };
}
async function check(r: Resource): Promise<Verdict> {
  try {
    const v = r.kind === 'youtube-video' || r.kind === 'youtube-playlist' ? await oembed(r.url) : await page(r.url);
    if (r.kind === 'youtube-playlist' && v.result === 'ok') { const ids = await playlist(r, status[r.id]).catch(() => undefined); if (ids?.length) status[r.id].videos = ids; }
    return v;
  } catch (e) { return broken(e); }
}

/** The weekly check comes again after 7 days. A link with less than 3 weeks left was missed twice, so a person has to open it. */
const SOON = 21;
const rows: string[] = [], soon: [number, string][] = []; const counts: Record<string, number> = {}; const answers: Verdict[] = [];
async function round(queue: [number, Resource][], together: number) {
  await Promise.all(Array.from({ length: together }, async () => { for (let q = queue.shift(); q; q = queue.shift()) answers[q[0]] = await check(q[1]); }));
}
await round([...list.entries()], 24);
// Some sites are only slow or busy for a moment, so they get one more try. India-only sites wait for the helper anyway.
const again = [...list.entries()].filter(([i, r]) => answers[i].result === 'could-not-check' && !r.openFromIndia);
if (again.length && again.length < list.length / 2) { await new Promise((r) => setTimeout(r, 10_000)); await round(again, 6); }
for (const [i, v] of believeNames(answers).entries()) {
  const r = list[i];
  const before = status[r.id];
  const old = clearChanged(before, approvals.links?.[r.id]);
  const after = applyCheck(old, { ...v, by: 'auto' }, today, r.openFromIndia);
  status[r.id] = after;
  const said = after.result ?? v.result;
  counts[said] = (counts[said] ?? 0) + 1;
  const left = daysLeft(r.url, after, today), shown = left === null ? 'HIDDEN' : '';
  if (left !== null && left < SOON) soon.push([left, `${String(left).padStart(3)} days left  ${r.id.padEnd(46)}${r.openFromIndia ? 'only the helper in Palana can open it' : 'a computer cannot open it now, please ask the helper'}`]);
  rows.push(`${said.padEnd(16)}${shown.padEnd(8)}${r.id.padEnd(46)}${r.openFromIndia ? 'India only, helper in Palana. ' : ''}${after.note || after.title || ''}`);
}
rows.sort(); soon.sort((a, b) => a[0] - b[0]);
const people = soon.length ? `These links hide themselves soon, if nobody in Palana opens them (page check/, part 1):\n${soon.map((x) => x[1]).join('\n')}` : 'No link hides itself in the next 3 weeks.';
const summary = `${list.length} links on ${today}: ${['ok', 'moved', 'changed', 'dead', 'not-opened', 'could-not-check'].map((k) => `${counts[k] ?? 0} ${k.replaceAll('-', ' ')}`).join(', ')}`;
console.log(`${rows.join('\n')}\n\n${summary}\n"Could not check" is never OK: the old date stays and runs out after 35 days.\n\n${people}`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n\n\`\`\`\n${people}\n\n${rows.join('\n')}\n\`\`\`\n`);
if (write) { writeFileSync('src/data/link-status.json', JSON.stringify(status, null, 1) + '\n'); console.log('Saved in src/data/link-status.json'); }
