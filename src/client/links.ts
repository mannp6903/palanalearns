// The phone checks every outside link again (SPEC section 12): opened in the last 35 days, and not marked bad.
// The pages are sent with every link hidden, so if this code cannot run, no link is shown.
import { isFresh, laterDate, localDay } from '../lib/link-rules.ts';
import { read, say, sayKeys } from './sound.ts';

type StatusFile = { links: Record<string, [opened: string | null, good: 0 | 1]> };
const root = document.documentElement;
const now = () => laterDate(localDay(), root.dataset.built!);
let news: StatusFile | null = null;
const all = (s: string) => document.querySelectorAll<HTMLElement>(s);

export function showLinks() {
  const offline = !navigator.onLine;
  for (const el of all('[data-link]')) {
    const latest = news ? (news.links[el.dataset.link!] ?? [null, 0]) : null;
    const opened = latest ? latest[0] : el.dataset.opened!;
    const good = (!latest || latest[1] === 1) && isFresh(opened, now());
    const phone = el.dataset.phone !== undefined;
    // A running video keeps its Close button when the signal drops. If the link itself went bad, the video stops first.
    if (!good && el.querySelector('iframe')) document.dispatchEvent(new Event('palana:stop-video'));
    el.hidden = !good || (offline && !phone && !el.querySelector('iframe'));
    for (const e of el.querySelectorAll<HTMLElement>('[data-phone-note]')) e.hidden = !offline;
    for (const e of el.querySelectorAll<HTMLElement>('[data-open-row]')) e.hidden = offline;
  }
  for (const g of all('[data-links]')) g.hidden = !g.querySelector('[data-link]:not([hidden])');
  for (const g of all('[data-no-link]')) g.hidden = !!document.querySelector('[data-link]:not([hidden])');
  for (const e of all('[data-when]')) e.hidden = (e.dataset.when === 'offline') !== offline;
}
export function startLinks() {
  for (const b of all('[data-door]')) b.addEventListener('click', () => {
    const panel = b.closest('.door')!.querySelector<HTMLElement>('[data-door-panel]')!;
    panel.hidden = !panel.hidden; b.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) say(read(b, 'door'));
  });
  const tip = new URLSearchParams(location.search).get('tip');
  for (const e of all('[data-tip]')) e.hidden = e.dataset.tip !== tip;
  if (!document.querySelector('[data-link]')) return;
  showLinks();
  const ask = () => fetch(`${root.dataset.base}status.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.links) { news = j; showLinks(); } }).catch(() => {});
  if (navigator.onLine) ask();
  addEventListener('online', () => { showLinks(); ask(); });
  addEventListener('offline', showLinks);
  // Without internet the next page cannot open. An app that is already on the phone says where to find it.
  for (const a of all('[data-phone-note]')) a.closest('a')?.addEventListener('click', (e) => { if (!navigator.onLine) { e.preventDefault(); sayKeys('go.phone'); } });
}
