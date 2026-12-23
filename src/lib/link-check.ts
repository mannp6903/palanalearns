// Turns what a website answered into one of the results of SPEC section 12. No network here, so it can be tested.
import type { Result } from './link-rules.ts';

export interface Answer { status: number; finalUrl: string; permanent: boolean; title: string | null }
export interface Verdict { result: Result; title?: string | null; note: string; noName?: boolean }

const bare = (h: string) => h.toLowerCase().replace(/^(www|m)\./, '');
/** The part of a name that one owner holds: example.org, but example.gov.in or example.co.uk. */
export function siteOf(host: string): string {
  const p = bare(host).split('.');
  const two = p.length > 2 && p.at(-1)!.length === 2 && /^(gov|co|ac|org|net|edu|nic|res|com)$/.test(p.at(-2)!);
  return p.slice(two ? -3 : -2).join('.');
}
const plain = (u: string) => { const x = new URL(u); return bare(x.host) + x.pathname.replace(/\/+$/, '') + x.search; };

// Pages that ask "are you a robot?" answer like a normal page, but nobody has seen the real one.
const WALL = /client challenge|just a moment|one moment|checking your browser|ddos|request unsuccessful|incapsula|attention required|access denied|captcha|are you a robot|verify you are human|request rejected|forbidden|security check|pardon our interruption|being redirected|^redirecting|\bblocked\b|maintenance|unavailable|bad gateway|gateway time-?out|server error|^[45]\d\d\b/i;
const GONE = /\b404\b|page not found|not found|for sale|this domain|domain (has )?expired|parked|suspended/i;

export function judge(url: string, a: Answer): Verdict {
  if (a.status === 404 || a.status === 410) return { result: 'dead', note: `The site answers ${a.status}` };
  if (siteOf(new URL(url).host) !== siteOf(new URL(a.finalUrl).host)) return { result: 'moved', note: `Goes to another site: ${new URL(a.finalUrl).host}` };
  if (a.status !== 200) return { result: 'could-not-check', note: `The site answers ${a.status}` };
  if (a.title && GONE.test(a.title)) return { result: 'dead', note: `The page says: ${a.title}` };
  if (a.title && WALL.test(a.title)) return { result: 'could-not-check', note: `Blocked: ${a.title}` };
  if (!a.title) return { result: 'could-not-check', note: 'It answers, but the page has no name, so a person must look at it' };
  if (a.permanent && plain(url) !== plain(a.finalUrl)) return { result: 'moved', note: `Moved for good to ${a.finalUrl}` };
  return { result: 'ok', title: a.title, note: '' };
}
/** YouTube answers normally even for removed videos, so we use its oEmbed answer. */
export function judgeYouTube(status: number, title: string | null): Verdict {
  if (status === 200) return { result: 'ok', title, note: '' };
  if ([400, 401, 403, 404].includes(status)) return { result: 'dead', note: `YouTube says removed, private or not allowed on other sites (${status})` };
  return { result: 'could-not-check', note: `YouTube answers ${status}` };
}
/**
 * "The site name does not exist" is only believed when this computer can find most other names in the same run.
 * If it cannot, the fault is here and not with the sites, so those links are "could not check".
 */
export function believeNames(all: Verdict[]): Verdict[] {
  const missing = all.filter((v) => v.noName).length;
  if (missing === 0 || missing < all.length * 0.2) return all;
  return all.map((v) => (v.noName ? { result: 'could-not-check', note: 'This computer cannot find most site names, so nothing is known about this link' } : v));
}
export const titleOf = (html: string): string | null => {
  // Some pages get their title later, by script. Then the name they give to other sites is used.
  const named = (key: string) => [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((m) => new RegExp(`(?:property|name)=["']?${key}["'\\s]`, 'i').test(m))?.match(/content=(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find(Boolean);
  const raw = [/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1], named('og:title'), named('application-name'), named('apple-mobile-web-app-title')].find((x) => x?.trim());
  const t = raw?.replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, 120) : null;
};
