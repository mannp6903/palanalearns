// Pages change softly. The browser itself melts one page into the next (@view-transition in global.css); an older browser just opens the page.
// Here the tapped picture gets the class of the big picture on the next page ("flies"), so the browser lets it fly there.
const WAIT = 3000; // ms: for so long one tap is enough. After that the same button works again, in case the page did not come.

export function startMoving() {
  const own = [...document.querySelectorAll('.flies')];
  const fly = (list: Element[]) => { document.querySelectorAll('.flies').forEach((e) => e.classList.remove('flies')); list.forEach((e) => e.classList.add('flies')); };
  let going = '', since = 0;
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || (a.hash && a.pathname === location.pathname)) return;
    if (a.href === going && performance.now() - since < WAIT) { e.preventDefault(); return; } // a second tap would only make the page start again from the beginning
    going = a.href; since = performance.now();
    const pic = a.closest('main') && [...a.querySelectorAll('.pic')].find((p) => !p.closest('.place-cloud'));
    if (pic) fly([pic]);
  });
  // Back on this page from the phone's memory: the picture flies home, and everything is as it was.
  addEventListener('pageshow', () => { going = ''; });
  addEventListener('pagereveal', (e) => { const t = (e as PageRevealEvent).viewTransition, home = () => fly(own); if (t) t.finished.then(home, home); else home(); });
}
