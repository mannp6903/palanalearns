// Does the host send exactly our files, and no cookies?   node scripts/check-host.ts https://palanalearns.com/
//   EXPECT        the fingerprint of the newest files.json. The check waits until the host sends that one.
//   EXPECT_SITE   test or live
//   WAIT          seconds between two looks for the newest version (20)
// It opens every file of the site and changes nothing. The workflow runs it after every publishing.
import { FILE_LIST, headerProblems, hostProblems, printOf, wayProblems, type Answer, type FileList, type Get } from '../src/lib/host.ts';
import { LIVE } from '../src/lib/share.ts';

const address = new URL(process.argv[2] ?? LIVE).href, { EXPECT: expect = '', EXPECT_SITE: site = '' } = process.env;
const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));
/** A cookie or an added header counts even if only one answer had it. A later clean answer never makes it good again. */
const seen = new Set<string>();
const once: Get = async (url) => {
  const r = await fetch(url, { redirect: 'manual', cache: 'no-store', headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(30_000) });
  const a = { status: r.status, headers: [...r.headers] as [string, string][], body: new Uint8Array(await r.arrayBuffer()) };
  for (const p of headerProblems(url, a)) seen.add(p);
  return a;
};
/** The line can break for a moment. A wrong answer is never asked twice, only a missing one. */
const get: Get = async (url) => { for (let n = 0; ; n++) try { const a = await once(url); if (a.status < 500 || n === 2) return a; await sleep(3); } catch (e) { if (n === 2) throw e; await sleep(3); } };
const text = (a: Answer) => Buffer.from(a.body).toString('utf8');

let problems: string[] = [], list: FileList | null = null;
// After publishing it can take some minutes until every computer of the host has the newest files.
for (let n = 0, last = expect ? 30 : 0; n <= last; n++) {
  if (n) await sleep(Number(process.env.WAIT ?? 20));
  problems = []; list = null;
  const a = await get(address + FILE_LIST).catch((e: Error) => e);
  if (a instanceof Error) { problems = [`${address}: no answer (${a.message})`]; continue; }
  if (a.status !== 200) { problems = [`${address}${FILE_LIST}: answers ${a.status}`]; continue; }
  if (expect && printOf(a.body) !== expect) { problems = ['The newest version is not online yet']; continue; }
  list = JSON.parse(text(a)) as FileList;
  problems = await hostProblems(get, address, list);
  if (!problems.length) break;
}
if (site && list && list.site !== site) problems.push(`This is the ${list.site} site, but the ${site} site belongs here`);
const at = new URL(address);
if (at.protocol === 'https:') {
  const ways = [address.replace('https:', 'http:'), ...(address === LIVE ? [address.replace('//', '//www.')] : [])];
  for (const way of ways) problems.push(...(await wayProblems(get, way, address)));
}
problems = [...seen, ...problems.filter((p) => !/THE HOST SETS A COOKIE|the host adds /.test(p))];
if (problems.length) {
  console.error(`\nTHE HOST IS NOT RIGHT: ${problems.length} problems at ${address}\n- ${problems.slice(0, 40).join('\n- ')}\n`);
  process.exit(1);
}
console.log(`The host is right: ${Object.keys(list!.files).length} files of the ${list!.site} site opened at ${address}. No cookies, nothing added, every file exactly as we made it.`);
