// Used by the workflow that publishes. Which site belongs on the address: test or live? (src/lib/launch.ts has the rules)
//   node scripts/which-site.ts <file with GitHub's answer about Pages, or null>
//   WORD   the owner's variable PALANA_SITE      REPO   owner/name of the project
import { appendFileSync, readFileSync } from 'node:fs';
import { whichSite, type Online, type Pages } from '../src/lib/launch.ts';
const pages = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Pages | null, { WORD = '', REPO = '', GITHUB_OUTPUT } = process.env;
interface Now { site: Online; version: string }
/** What is online now. Its version is used again when the newest one cannot be built, if it is the same kind of site. */
async function online(address: string): Promise<Now> {
  const url = new URL('status.json', address.replace(/^http:/, 'https:').replace(/\/?$/, '/'));
  for (let n = 0; n < 3; n++) try {
    if (n) await new Promise((done) => setTimeout(done, 4000));
    const a = await fetch(url, { signal: AbortSignal.timeout(20_000), cache: 'no-store' });
    if (a.status === 404) return { site: 'nothing', version: '' };
    const now = await a.json() as Partial<Now>;
    if (now.site === 'live' || now.site === 'test') return { site: now.site, version: /^[0-9a-f]{40}$/.test(now.version ?? '') ? now.version! : '' };
  } catch { /* ask again */ }
  return { site: 'no answer', version: '' };
}
const now: Now = pages?.build_type === 'workflow' ? await online(pages.html_url) : { site: 'nothing', version: '' }, site = whichSite(WORD, pages, REPO, now.site);
if ('problem' in site) { console.log(`::error::${site.problem}. Nothing was published. The steps are in docs/launch-checklist.md.`); process.exit(1); }
const out = { ...site, last_good: now.site === site.mode ? now.version : '' };
for (const [k, v] of Object.entries(out)) { console.log(`${k}: ${v || '-'}`); if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `${k}=${v}\n`); }
if (!site.address) console.log(WORD.trim().toLowerCase() === 'off' ? '::warning::PALANA_SITE says off, so nothing is published.' : '::notice::The address is not switched on yet. Settings, Pages, Source: GitHub Actions.');
