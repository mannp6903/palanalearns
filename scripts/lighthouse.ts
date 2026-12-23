// Lighthouse, mobile, slow connection (slow 4G, a phone 4 times slower than this computer).
//   node scripts/lighthouse.ts [address]
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
const site = process.argv[2] ?? 'http://localhost:4321/';
const pages = ['', 'animals/', 'lesson/ga/', 'lesson/ma/', 'stage/1/', 'make/', 'make/kite-game/', 'go/storyweaver-gujarati-stories/', 'go/matra-and-barakhadi-rasik-education/', 'help/', 'parents/', 'en/', 'en/lesson/ma/', 'en/parents/'];
const dir = '.lighthouse'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
type Report = { categories: Record<string, { score: number; auditRefs: { id: string }[] }>; audits: Record<string, { score: number | null; numericValue?: number; title: string }> };
let bad = 0; const lines: string[] = []; const queue = pages.map((p, i) => [p, i] as const);
const run = (page: string, out: string) => new Promise<string>((done) => {
  const p = spawn('npx', ['lighthouse', site + page, '--quiet', '--output=json', `--output-path=${out}`, '--only-categories=performance,accessibility', '--chrome-flags=--headless --no-sandbox'], { env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? '/opt/pw-browsers/chromium' }, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; p.stderr.on('data', (d) => { err += d; });
  p.on('close', () => done(err));
});
const one = async (page: string, i: number) => {
  const out = `${dir}/${i}.json`;
  const err = await run(page, out);
  try {
    const r = JSON.parse(readFileSync(out, 'utf8')) as Report;
    const perf = Math.round(r.categories.performance.score * 100), acc = Math.round(r.categories.accessibility.score * 100);
    const fails = r.categories.accessibility.auditRefs.map((a) => r.audits[a.id]).filter((a) => a.score !== null && a.score < 1).map((a) => a.title);
    const ok = perf >= 90 && acc >= 95; if (!ok) bad++;
    lines[i] = `${ok ? 'pass' : 'FAIL'}  speed ${String(perf).padStart(3)}  easy to use ${String(acc).padStart(3)}  biggest thing seen after ${((r.audits['largest-contentful-paint'].numericValue ?? 0) / 1000).toFixed(1)} s  phone busy for ${Math.round(r.audits['total-blocking-time'].numericValue ?? 0)} ms  /${page}${fails.length ? `  (${fails.join('; ')})` : ''}`;
  } catch { bad++; lines[i] = `FAIL  no report  /${page} ${err.slice(-200)}`; }
};
// The very first start of the browser is slow and would be counted against the first pages.
// So it starts once before measuring. Every page is still measured, once, with the same pass marks.
await run('404.html', `${dir}/warm-up.json`);
// Two at a time: enough processor is left, so the speed marks stay true.
await Promise.all([0, 1].map(async () => { for (let q = queue.shift(); q; q = queue.shift()) await one(...q); }));
console.log(`${lines.join('\n')}\n${bad ? `${bad} pages FAILED` : `All ${pages.length} pages passed (speed 90+, easy to use 95+)`}`);
process.exit(bad ? 1 : 0);
