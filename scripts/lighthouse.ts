// Lighthouse, mobile, slow connection (slow 4G, a phone 4 times slower than this computer).
//   node scripts/lighthouse.ts [address] [home: only the two Home pages of a child who was here before]
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
const site = process.argv[2] ?? 'http://localhost:4321/';
const pages = ['', 'animals/', 'lesson/ga/', 'lesson/ma/', 'stage/1/', 'make/', 'make/kite-game/', 'go/storyweaver-gujarati-stories/', 'go/matra-and-barakhadi-rasik-education/', 'help/', 'parents/', 'en/', 'en/lesson/ma/', 'en/parents/',
  'stage/0/', 'stage/2/', 'stage/3/', 'lesson/safe-body/', 'lesson/story-1/', 'lesson/num-5/', 'lesson/en-5/', 'make/story/', 'make/talk/', 'school/', 'school/9/', 'en/stage/1/', 'en/school/9/',
  'road/', 'love/', 'explore/', 'explore/science/', 'stage/4/', 'stage/6/', 'stage/8/', 'lesson/sci-1/', 'lesson/code-1/', 'lesson/ai-1/', 'lesson/safe-fake/',
  'make/letter/', 'make/game/', 'make/teach/', 'make/cricket/', 'make/plan/', 'make/film/', 'make/toy/', 'go/teachable-machine/', 'en/love/', 'en/explore/ai/', 'en/make/game/',
  'poster/', 'credits/', 'offline/', 'en/poster/', 'en/parents/', 'party/', 'lesson/pa/', 'lesson/sci-2/'];
/** Home as a child sees it who has been here before: with the map and the daily plan. Needs a browser that remembers. */
const KNOWN = ['', 'en/'];
const dir = '.lighthouse'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
type Report = { categories: Record<string, { score: number; auditRefs: { id: string }[] }>; audits: Record<string, { score: number | null; numericValue?: number; title: string; details?: { items?: { url: string; duration: number }[] } }> };
let bad = 0; const lines: string[] = []; const queue = process.argv[3] === 'home' ? [] : pages.map((p, i) => [p, i] as const);
const run = (page: string, out: string, more: string[] = []) => new Promise<string>((done) => {
  const p = spawn('npx', ['lighthouse', site + page, '--quiet', '--output=json', `--output-path=${out}`, '--only-categories=performance,accessibility', ...(more.length ? more : ['--chrome-flags=--headless --no-sandbox'])], { env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium' }, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; p.stderr.on('data', (d) => { err += d; });
  p.on('close', () => done(err));
});
const one = async (page: string, i: number, more: string[] = [], label = '') => {
  const out = `${dir}/${i}.json`;
  const err = await run(page, out, more);
  try {
    const r = JSON.parse(readFileSync(out, 'utf8')) as Report;
    const perf = Math.round(r.categories.performance.score * 100), acc = Math.round(r.categories.accessibility.score * 100);
    const fails = r.categories.accessibility.auditRefs.map((a) => r.audits[a.id]).filter((a) => a.score !== null && a.score < 1).map((a) => a.title);
    const ok = perf >= 90 && acc >= 95; if (!ok) bad++;
    const long = ok ? '' : `\n      longest waits: ${(r.audits['long-tasks']?.details?.items ?? []).slice(0, 5).map((x) => `${Math.round(x.duration)} ms ${x.url.split('/').pop() || x.url}`).join(', ')}`;
    lines[i] = `${ok ? 'pass' : 'FAIL'}  speed ${String(perf).padStart(3)}  easy to use ${String(acc).padStart(3)}  biggest thing seen after ${((r.audits['largest-contentful-paint'].numericValue ?? 0) / 1000).toFixed(1)} s  phone busy for ${Math.round(r.audits['total-blocking-time'].numericValue ?? 0)} ms  /${page}${label}${fails.length ? `  (${fails.join('; ')})` : ''}${long}`;
  } catch { bad++; lines[i] = `FAIL  no report  /${page} ${err.slice(-200)}`; }
};
// The very first start of the browser is slow and would be counted against the first pages.
// So it starts once before measuring. Every page is still measured, once, with the same pass marks.
await run('404.html', `${dir}/warm-up.json`);
// Two at a time: enough processor is left, so the speed marks stay true.
await Promise.all([0, 1].map(async () => { for (let q = queue.shift(); q; q = queue.shift()) await one(...q); }));
// The same browser as above: on GitHub that is Chrome, because Playwright's own browser is not installed for this job.
const PORT = 9333, browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: [`--remote-debugging-port=${PORT}`] });
// Lighthouse opens its own tab in this browser. That tab shares the memory of the browser's first window.
const cdp = await browser.newBrowserCDPSession(), { targetId } = await cdp.send('Target.createTarget', { url: `${site}help/` });
const port = async (path: string) => (await fetch(`http://localhost:${PORT}${path}`)).json() as Promise<{ id: string; webSocketDebuggerUrl: string }[]>;
const tab = (await port('/json')).find((x) => x.id === targetId)!, ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; }); await new Promise((r) => setTimeout(r, 800));
const child = JSON.stringify({ start: 'ga', done: ['ga', 'ma', 'na', 'me-ask'], traces: {} });
await new Promise((r) => { ws.onmessage = r; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: `localStorage.setItem('palana:last','mor');localStorage.setItem('palana:a:mor',${JSON.stringify(child)})` } })); }); ws.close();
for (const [n, page] of KNOWN.entries()) await one(page, pages.length + n, [`--port=${PORT}`, '--disable-storage-reset'], '  (a child who was here before: map and today)');
await browser.close();
console.log(`${lines.filter(Boolean).join('\n')}\n${bad ? `${bad} pages FAILED` : `All ${lines.filter(Boolean).length} pages passed (speed 90+, easy to use 95+)`}`);
process.exit(bad ? 1 : 0);
