// Keeps our lessons on this phone, so they open without internet (SPEC section 18). The work is done beside the page, in sw.ts.
// It starts when the page has been quiet for a moment, so it never takes the internet away from the page the child is waiting for.
import type { Message } from './sw.ts';
const root = document.documentElement, base = root.dataset.base!;
const can = 'serviceWorker' in navigator;
let worker: Promise<ServiceWorker | null> | undefined;
/** Null when the phone cannot do it, for example in a private window. Everything still works with internet. */
export const keeper = (): Promise<ServiceWorker | null> => (worker ??= !can ? Promise.resolve(null)
  : navigator.serviceWorker.register(`${base}sw.js`, { scope: base, updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then((r) => r.active).catch(() => null));

/** The pages this child can open next from here. They are saved first. */
const near = () => [location.href, ...[...document.querySelectorAll<HTMLAnchorElement>('[data-finish], a[href]')].map((a) => a.href)]
  .map((h) => new URL(h)).filter((u) => u.origin === location.origin && u.pathname.startsWith(base)).map((u) => u.pathname.slice(base.length));
export const save = async () => {
  if (!navigator.onLine) return;
  (await keeper())?.postMessage({ save: root.lang === 'en' ? 'en' : 'gu', first: [...new Set(near())] } satisfies Message);
};
export function startKeeping() {
  if (!can || document.body.classList.contains('desk')) return; // the check desk is the owner's tool and always needs the newest page
  const soon = () => setTimeout(save, 4000);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
  addEventListener('online', soon);
}
