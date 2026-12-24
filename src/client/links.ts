// The phone checks every outside link again (SPEC section 12): opened in the last 35 days, and not marked bad.
// The pages are sent with every link hidden, so if this code cannot run, no link is shown.
import { isFresh, laterDate, localDay } from '../lib/link-rules.ts';
import { read, say, sayKeys } from './sound.ts';
import { lastNews, setNews, type LinkNews } from './store.ts';

const root = document.documentElement;
/**
 * wait: the newest link results have not come yet, so no link shows. A page that was saved on this phone cannot know that a link died.
 * no: they did not come. Then it is the same as without internet: outside links stay hidden, only an app on the phone stays.
 */
let answer: 'wait' | 'yes' | 'no' = 'wait';
let news: LinkNews | null = lastNews();
/** The page may be an older one that was saved on the phone, so the day the newest link results were made counts too. */
const now = () => laterDate(laterDate(localDay(), root.dataset.built!), news?.built ?? '');
const all = (s: string) => document.querySelectorAll<HTMLElement>(s);

export function showLinks() {
  const offline = !navigator.onLine, waits = !offline && answer === 'wait', alone = offline || answer === 'no';
  for (const el of all('[data-link]')) {
    // Without internet the newer one counts: the results this phone saw last, or the page.
    const latest = news && (answer === 'yes' || news.built >= root.dataset.built!) ? (news.links[el.dataset.link!] ?? [null, 0]) : null;
    const opened = latest ? latest[0] : el.dataset.opened!;
    const good = (!latest || latest[1] === 1) && isFresh(opened, now());
    const phone = el.dataset.phone !== undefined, plays = !!el.querySelector('iframe');
    // A running video keeps its Close button when the signal drops. If the link itself went bad, the video stops first.
    if (!good && plays) document.dispatchEvent(new Event('palana:stop-video'));
    el.hidden = !good || (!plays && (waits || (alone && !phone)));
    const speaker = el.querySelector<HTMLElement>('[data-say]');
    if (el.dataset.phone && speaker) { el.dataset.name ??= speaker.dataset.say; speaker.dataset.say = alone ? el.dataset.phone : el.dataset.name; }
    for (const e of el.querySelectorAll<HTMLElement>('[data-phone-note]')) e.hidden = !alone;
    for (const e of el.querySelectorAll<HTMLElement>('[data-open-row]')) e.hidden = alone;
  }
  for (const g of all('[data-links]')) g.hidden = !g.querySelector('[data-link]:not([hidden])');
  for (const g of all('[data-no-link]')) g.hidden = waits || !!document.querySelector('[data-link]:not([hidden])');
  for (const e of all('[data-when]')) e.hidden = (e.dataset.when === 'offline') !== offline;
}
/** Asks for the newest link results. A page without links asks at most once a day, so that this phone knows them when the internet is gone. */
async function ask() {
  try {
    const r = await fetch(`${root.dataset.base}status.json`, { cache: 'no-store' }), j = r.ok ? await r.json() as LinkNews : null;
    if (!j?.links) throw new Error('no link results');
    news = j; setNews(j); answer = 'yes';
  } catch { if (answer === 'wait') answer = 'no'; }
  showLinks();
}
export function startLinks() {
  for (const b of all('[data-door]')) b.addEventListener('click', () => {
    const panel = b.closest('.door')!.querySelector<HTMLElement>('[data-door-panel]')!;
    panel.hidden = !panel.hidden; b.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) say(read(b, 'door'));
  });
  const tip = new URLSearchParams(location.search).get('tip');
  for (const e of all('[data-tip]')) e.hidden = e.dataset.tip !== tip;
  const links = document.querySelector('[data-link]');
  if (!links) setTimeout(() => { if (navigator.onLine && news?.seen !== localDay()) ask(); }, 5000);
  if (!document.querySelector('[data-link], [data-when]')) return;
  showLinks();
  if (links && navigator.onLine) ask();
  addEventListener('online', () => { if (answer === 'no') answer = 'wait'; showLinks(); if (links) ask(); });
  addEventListener('offline', showLinks);
  // Without internet the next page cannot open. An app that is already on the phone says where to find it.
  for (const a of all('[data-phone-note]')) a.closest('a')?.addEventListener('click', (e) => { if (!navigator.onLine || answer === 'no') { e.preventDefault(); sayKeys('go.phone'); } });
}
