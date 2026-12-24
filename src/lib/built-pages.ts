// Looks at the finished pages, the way a phone receives them.
const decode = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

export interface Allowed { urls: Set<string>; numbers: Set<string>; words: Set<string> }

/** Where a build may go. Pretend approvals, dates or link results may never end up in dist, the folder that gets published. */
export function folderProblem(folder: string, pretend: boolean): string | null {
  if (folder === 'dist') return pretend ? 'Pretend data needs its own folder. Set PALANA_OUT' : null;
  return /^(site-for-tests|\.live-[a-z]+)$/.test(folder) ? null : `Not a folder for a finished site: ${folder}`;
}
export function checkPage(name: string, html: string, allowed: Allowed): string[] {
  const out: string[] = [];
  const NAMESPACES = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xlink'];
  for (const m of decode(html).matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`;<>\\)]*/gi)) {
    const url = m[0];
    if (NAMESPACES.includes(url) || allowed.urls.has(url)) continue;
    if (url === 'https://www.youtube-nocookie.com') continue; // the bare name, in our safety rules. Each video must be in allowed.urls.
    out.push(`${name}: address not allowed: ${url}`);
  }
  for (const m of html.matchAll(/href="tel:([^"]*)"/g)) if (!allowed.numbers.has(m[1])) out.push(`${name}: phone number not in the resource file: ${m[1]}`);
  if (/<form\b/i.test(html)) out.push(`${name}: has a form`);
  if (/document\.cookie/.test(html)) out.push(`${name}: uses cookies`);
  if (/rel="(?:dns-prefetch|preconnect|prefetch|prerender)"/.test(html)) out.push(`${name}: makes an early connection`);
  if (name.startsWith('check/') || name.startsWith('en/check/')) return out; // owner's tool, test site only
  const body = html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<head\b[\s\S]*?<\/head>/i, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const m of body.matchAll(/>([^<]+)</g)) {
    const text = decode(m[1]).trim();
    if (!text || /^[\d\s+.,:!?\-–×/]+$/.test(text) || allowed.words.has(text)) continue;
    out.push(`${name}: words that are not in the word files: "${text.slice(0, 60)}"`);
  }
  return out;
}
/** Our own addresses in a page that lead to nothing. `there` says if a file is in the finished site. */
export function missingPages(name: string, html: string, base: string, there: (file: string) => boolean): string[] {
  const own = [...html.matchAll(/\s(?:href|src|poster)="(\/[^"]*)"/g)].map((m) => decode(m[1]).replace(/[?#].*$/, ''));
  return [...new Set(own)].filter((a) => !a.startsWith(base) || !there(decodeURIComponent(a.slice(base.length)).replace(/(^|\/)$/, '$1index.html'))).map((a) => `${name}: leads to a page or file that is not there: ${a}`);
}
