// My own four-picture story. Kept only on this phone.
import { finish, lastAnimal, load, save, type Frame } from './store.ts';
import { read, say, sayKeys, text } from './sound.ts';
import { FONT } from './paper.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = <T extends HTMLElement>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];
const animal = lastAnimal();
const build = $('[data-build]'), finished = $('[data-done-story]');
const urls = JSON.parse(build.dataset.urls!) as { places: string[]; who: string[]; things: string[] };
const PARTS = ['place', 'who', 'friend', 'thing'] as const;
const START: Frame[] = [[0, 0, -1, -1], [1, 0, -1, 0], [2, 0, 1, -1], [0, 0, 1, 2]];
const good = (f: unknown): f is Frame => Array.isArray(f) && f.length === 4 && f.every((n) => Number.isInteger(n)) && !!urls.places[f[0]] && !!urls.who[f[1]];
const saved = load(animal).tale;
const story: Frame[] = saved?.length === 4 && saved.every(good) ? saved : START;
let at = 0;

/** Where each picture stands, in a picture of 320 by 200. */
function pieces([place, who, friend, thing]: Frame): [url: string, x: number, y: number, w: number, h: number][] {
  return [
    [urls.places[place], 0, 0, 320, 200], [urls.who[who], 26, 68, 118, 118],
    ...(urls.who[friend] ? [[urls.who[friend], 186, 72, 114, 114] as [string, number, number, number, number]] : []),
    ...(urls.things[thing] ? [[urls.things[thing], 134, 116, 62, 62] as [string, number, number, number, number]] : []),
  ];
}
function put(box: HTMLElement, frame: Frame) {
  box.replaceChildren(...pieces(frame).map(([url, x, y, w]) => {
    const i = new Image(); i.src = url; i.alt = '';
    i.style.cssText = `left:${(x / 320) * 100}%;top:${(y / 200) * 100}%;width:${(w / 320) * 100}%`;
    return i;
  }));
}
function show() {
  put($('[data-scene]'), story[at]);
  all('[data-mini]').forEach((m, i) => put(m, story[i]));
  all('[data-frame]').forEach((b, i) => b.setAttribute('aria-current', String(i === at)));
  all('[data-ask]').forEach((a, i) => { a.hidden = i !== at; });
  PARTS.forEach((p, k) => all(`[data-choices="${p}"] [data-pick]`).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.pick! === story[at][k]))));
}
function tab(id: string) {
  all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tab === id)));
  all('[data-choices]').forEach((c) => { c.hidden = c.dataset.choices !== id; });
}
const go = (n: number) => { at = n; show(); sayKeys(`tale.${n + 1}`); };

all('[data-frame]').forEach((b, i) => { b.onclick = () => go(i); });
all('[data-tab]').forEach((b) => { b.onclick = () => { tab(b.dataset.tab!); say(read(b, 'read')); }; });
PARTS.forEach((p, k) => all(`[data-choices="${p}"] [data-pick]`).forEach((b) => { b.onclick = () => {
  story[at][k] = +b.dataset.pick!; save(animal, (s) => { s.tale = story; }); show();
}; }));

const picture = (url: string) => new Promise<HTMLImageElement>((done, no) => { const i = new Image(); i.onload = () => done(i); i.onerror = no; i.src = url; });
async function poster() {
  const el = $<HTMLCanvasElement>('[data-poster]'), c = el.getContext('2d')!;
  c.fillStyle = '#DDF1FB'; c.fillRect(0, 0, 1000, 760);
  c.fillStyle = '#14274A'; c.font = `800 52px ${FONT}`; c.textAlign = 'center'; c.fillText(el.dataset.title!, 500, 72);
  for (const [n, frame] of story.entries()) {
    const k = 460 / 320, left = 30 + (n % 2) * 480, top = 110 + Math.floor(n / 2) * 318;
    c.save(); c.beginPath(); c.roundRect(left, top, 460, 288, 26); c.clip();
    for (const [url, x, y, w, h] of pieces(frame)) c.drawImage(await picture(url), left + x * k, top + y * k, w * k, h * k);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(left + 40, top + 40, 28, 0, 7); c.fill();
    c.fillStyle = '#14274A'; c.font = `800 38px ${FONT}`; c.fillText(String(n + 1), left + 40, top + 53);
    c.restore();
  }
}
$('[data-on]').onclick = () => {
  if (at < 3) return go(at + 1);
  build.hidden = true; finished.hidden = false; scrollTo(0, 0);
  save(animal, (s) => { s.tale = story; });
  poster().catch(() => {}); sayKeys('tale.tell');
};
$('[data-change]').onclick = () => { finished.hidden = true; build.hidden = false; go(0); };
$('[data-told]').onclick = () => { finish(animal, 'story'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); partyTime(); };
$('[data-keep]').onclick = () => $<HTMLCanvasElement>('[data-poster]').toBlob((b) => {
  if (!b) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'palana-story.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
});
show();
