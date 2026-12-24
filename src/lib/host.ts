// Looks at a published site from outside: does the host send exactly our files, and nothing else? (SPEC section 18b)
// A host that adds cookies, counters or adverts to our pages would break the promise to the children, and nobody would see it.
import { createHash } from 'node:crypto';

/** Written by the build as files.json: every file of the site with its fingerprint. */
export interface FileList { site: 'test' | 'live'; version: string; files: Record<string, string> }
export const FILE_LIST = 'files.json';
export const printOf = (body: string | Uint8Array) => createHash('sha256').update(body).digest('hex').slice(0, 32);

export interface Answer { status: number; headers: [name: string, value: string][]; body: Uint8Array }
export type Get = (url: string) => Promise<Answer>;
const header = (a: Answer, name: string) => a.headers.find(([n]) => n.toLowerCase() === name)?.[1] ?? '';

/** Headers that set a cookie, send reports about the child's phone to somebody, or load something that is not ours. */
const NEVER = ['set-cookie', 'set-cookie2', 'nel', 'report-to', 'reporting-endpoints', 'content-security-policy-report-only', 'refresh', 'link', 'critical-ch', 'accept-ch'];
export const headerProblems = (where: string, a: Answer): string[] => NEVER.filter((n) => header(a, n)).map((n) => (n.startsWith('set-cookie') ? `${where}: THE HOST SETS A COOKIE (${header(a, n).split('=')[0]})` : `${where}: the host adds "${n}"`));

const TYPE: Record<string, RegExp> = { html: /^text\/html\b.*utf-8/i, js: /javascript/i, css: /^text\/css/i, svg: /^image\/svg\+xml/i, json: /json/i, webmanifest: /json/i, png: /^image\/png/i, m4a: /^(audio|video)\/(mp4|x-m4a|m4a)/i };
/** The address of a file: lesson/ga/index.html is opened as lesson/ga/ */
const placeOf = (file: string) => file.replace(/(^|\/)index\.html$/, '$1');

/** Everything that is wrong with the site at this address. An empty list means: exactly our files, and no cookies. */
export async function hostProblems(get: Get, address: string, list: FileList, atOnce = 8): Promise<string[]> {
  const out: string[] = [], files = Object.entries(list.files);
  const look = async ([file, print]: [string, string]) => {
    const where = `/${placeOf(file)}`, a = await get(new URL(placeOf(file).split('/').map(encodeURIComponent).join('/'), address).href).catch((e: Error) => e);
    if (a instanceof Error) return void out.push(`${where}: no answer (${a.message})`);
    out.push(...headerProblems(where, a));
    if (a.status !== 200) return void out.push(`${where}: answers ${a.status}`);
    if (printOf(a.body) !== print) out.push(`${where}: is not the file we made. The host changed it, or it is an older one`);
    const type = TYPE[file.split('.').pop()!];
    if (type && !type.test(header(a, 'content-type'))) out.push(`${where}: is sent as "${header(a, 'content-type')}"`);
  };
  let next = 0;
  await Promise.all(Array.from({ length: atOnce }, async () => { while (next < files.length) await look(files[next++]); }));
  // An address that is not there must say so, and show our own kind page.
  const lost = await get(new URL('this/page/is/not/there/', address).href);
  out.push(...headerProblems('a page that is not there', lost));
  if (lost.status !== 404 || printOf(lost.body) !== list.files['404.html']) out.push(`A page that is not there: answers ${lost.status}, ${printOf(lost.body) === list.files['404.html'] ? '' : 'not '}with our own page`);
  return out;
}

/** An old address (http, or with www) must lead straight to the right one, without a cookie on the way. */
export async function wayProblems(get: Get, from: string, to: string): Promise<string[]> {
  const out: string[] = []; let at = from;
  for (let step = 0; step < 4; step++) {
    const a = await get(at).catch((e: Error) => e);
    if (a instanceof Error) return [...out, `${from}: no answer (${a.message})`];
    out.push(...headerProblems(at, a));
    if (at === to) return out;
    const next = a.status >= 300 && a.status < 400 ? header(a, 'location') : '';
    if (!next) return [...out, `${from}: does not lead to ${to}. It stops at ${at} with ${a.status}`];
    at = new URL(next, at).href;
    if (new URL(at).hostname.replace(/^www\./, '') !== new URL(to).hostname) return [...out, `${from}: leads to another website: ${at}`];
  }
  return [...out, `${from}: goes round and round`];
}
