// The phone checks every outside link again (SPEC section 12): opened in the last 35 days, and not marked bad.
import { isFresh, laterDate } from '../lib/link-rules.ts';

type StatusFile = { links: Record<string, [opened: string | null, good: 0 | 1]> };
const root = document.documentElement;
const now = () => laterDate(new Date().toLocaleDateString('en-CA'), root.dataset.built!);
let news: StatusFile | null = null;

function show() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-link]')) {
    const id = el.dataset.link!;
    const latest = news ? (news.links[id] ?? [null, 0]) : null;
    const opened = latest ? latest[0] : el.dataset.opened!;
    const good = (!latest || latest[1] === 1) && isFresh(opened, now());
    const offline = !navigator.onLine;
    el.hidden = !good || (offline && el.dataset.phone === undefined);
    el.classList.toggle('from-phone', good && offline);
  }
  for (const g of document.querySelectorAll<HTMLElement>('[data-links]')) g.hidden = !g.querySelector('[data-link]:not([hidden])');
  for (const g of document.querySelectorAll<HTMLElement>('[data-no-link]')) g.hidden = !!document.querySelector('[data-link]:not([hidden])');
}
export function startLinks() {
  if (!document.querySelector('[data-link]')) return;
  show();
  const ask = () => fetch(`${root.dataset.base}status.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.links) { news = j; show(); } }).catch(() => {});
  if (navigator.onLine) ask();
  addEventListener('online', () => { show(); ask(); });
  addEventListener('offline', show);
}
