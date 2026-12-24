// Used by the workflow that publishes. Which site belongs on the address: test or live? (src/lib/launch.ts has the rules)
//   node scripts/which-site.ts <file with GitHub's answer about Pages, or null>
//   WORD   the owner's variable PALANA_SITE      REPO   owner/name of the project
import { appendFileSync, readFileSync } from 'node:fs';
import { whichSite, type Pages } from '../src/lib/launch.ts';
const pages = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Pages | null, { WORD = '', REPO = '', GITHUB_OUTPUT } = process.env;
/** What is online now. Its version is used again when the newest one cannot be built, if it is the same kind of site. */
interface Online { site: 'test' | 'live' | ''; version: string }
async function online(address: string): Promise<Online> {
  try {
    const now = await (await fetch(new URL('status.json', address.replace(/^http:/, 'https:').replace(/\/?$/, '/')), { signal: AbortSignal.timeout(20_000), cache: 'no-store' })).json() as Partial<Online>;
    return { site: now.site === 'live' || now.site === 'test' ? now.site : '', version: /^[0-9a-f]{40}$/.test(now.version ?? '') ? now.version! : '' };
  } catch { return { site: '', version: '' }; }
}
const now = pages?.build_type === 'workflow' ? await online(pages.html_url) : { site: '' as const, version: '' }, site = whichSite(WORD, pages, REPO, now.site);
if ('problem' in site) { console.log(`::error::${site.problem}. Nothing was published. The steps are in docs/launch-checklist.md.`); process.exit(1); }
const out = { ...site, last_good: now.site === site.mode ? now.version : '' };
for (const [k, v] of Object.entries(out)) { console.log(`${k}: ${v || '-'}`); if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `${k}=${v}\n`); }
if (!site.address) console.log('::notice::The address is not switched on yet. Settings, Pages, Source: GitHub Actions.');
