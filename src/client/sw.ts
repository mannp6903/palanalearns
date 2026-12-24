// The service worker. It saves our own pages and lessons on the phone, so that they open without internet (SPEC section 18).
// It never touches another website, and never saves the pages before an outside link, the link results or the check desk.
import { isPage, MARK_LENGTH, withoutDates, type Entry, type SavedList } from '../lib/offline.ts';

interface Waits extends Event { waitUntil(p: Promise<unknown>): void }
interface Asks extends Waits { request: Request; respondWith(r: Promise<Response>): void }
export type Message = { save?: 'gu' | 'en'; first?: string[]; ask?: true };
interface Tells extends Waits { data: Message; ports: readonly MessagePort[] }
const me = self as unknown as { location: Location; clients: { claim(): Promise<void> }; skipWaiting(): Promise<void>;
  addEventListener(type: 'install' | 'activate', f: (e: Waits) => void): void; addEventListener(type: 'fetch', f: (e: Asks) => void): void; addEventListener(type: 'message', f: (e: Tells) => void): void };

/** The test address is shared with other projects, so everything here carries our own folder in its name. */
const BASE = new URL('./', me.location.href).pathname, MINE = `palana:${BASE}:`, NAME = `${MINE}1`;
const NOW = `${BASE}~now`, OLD = `${BASE}~old`, NEXT = `${BASE}~next`, SPENT = `${BASE}~spent`;
const at = (path: string, mark: string) => `${BASE}${path}?v=${mark}`;
let box: Promise<Cache> | undefined;
const open = () => (box ??= caches.open(NAME));

/** now: a whole version is on the phone. old: the version before it, for a page that is still open. next: still being saved. */
type Lists = { now?: SavedList; old?: SavedList; next?: SavedList };
let lists: Promise<Lists> | undefined;
const read = async <T>(key: string) => (await (await open()).match(key))?.json() as Promise<T | undefined>;
const write = (key: string, value: unknown) => put(key, () => new Response(JSON.stringify(value)));
const known = () => (lists ??= Promise.all([read<SavedList>(NOW), read<SavedList>(OLD), read<SavedList>(NEXT)]).then(([now, old, next]) => ({ now, old, next })));
const needed = (l: SavedList) => [l.shared, l.gu, l.en].flatMap((g) => Object.entries(g));
const every = (l: SavedList) => [...needed(l), ...Object.entries(l.sound), ...Object.entries(l.use)];
const entry = (l: SavedList | undefined, path: string): Entry | undefined => l && (l.shared[path] ?? l.gu[path] ?? l.en[path] ?? l.sound[path] ?? l.use[path]);
/** Everything that is on this phone, as the names it is saved under. */
const keys = async () => new Set((await (await open()).keys()).map((r) => decodeURI(new URL(r.url).pathname + new URL(r.url).search)));
async function find(l: SavedList | undefined, path: string) { const e = entry(l, path); return e && (await open()).match(at(path, e[0])); }

let full = false;
/** One after another, so that nobody else takes the room that was just made. */
let line: Promise<unknown> = Promise.resolve();
const put = (key: string, res: () => Response, path?: string): Promise<void> => { const mine = line.then(() => store(key, res, path)); line = mine.catch(() => {}); return mine; };
/** Saves something. On a full phone, what is needed least makes room for it. */
async function store(key: string, res: () => Response, path?: string): Promise<void> {
  const cache = await open();
  for (;;) {
    try { return await cache.put(key, res()); } catch (e) {
      if ((e as Error).name !== 'QuotaExceededError') throw e;
      if (await makeRoom(path)) continue;
      // The last way: the new copy of a page takes the place of its older copy. If that is not enough, the older one comes back.
      const older = path !== undefined && isPage(path) ? entry((await known()).now, path) : undefined, name = older && at(path!, older[0]);
      const back = name && name !== key ? await cache.match(name) : undefined;
      if (back) {
        const body = await back.arrayBuffer(), kind = back.headers.get('content-type') ?? '';
        await cache.delete(name!);
        try { return await cache.put(key, res()); } catch { await cache.put(name!, new Response(body, { headers: { 'content-type': kind } })).catch(() => {}); }
      }
      full = true; throw e;
    }
  }
}
/** First what nobody needs any more: files of no version, and a page whose newer copy is here. Then the last recordings in the line. */
async function makeRoom(path?: string): Promise<boolean> {
  const { now, next } = await known(), there = await keys(), cache = await open(), wanted = new Set<string>();
  for (const l of [now, next]) if (l) for (const [p, e] of every(l)) {
    const newer = l === now && isPage(p) ? entry(next, p) : undefined;
    if (!newer || newer[0] === e[0] || !there.has(at(p, newer[0]))) wanted.add(at(p, e[0]));
  }
  let go = [...there].filter((k) => k.includes('?v=') && !wanted.has(k));
  const sound = Object.entries((next ?? now)?.sound ?? {});
  if (!go.length && !(path !== undefined && sound.some(([p]) => p === path))) go = sound.map(([p, e]) => at(p, e[0])).filter((k) => there.has(k)).slice(-10);
  for (const k of go) await cache.delete(k);
  return go.length > 0;
}

/** Loads one file and keeps it, but only if it is exactly the file on the list. False when the server is just changing over. */
async function bring(path: string, [mark]: Entry): Promise<boolean> {
  const res = await fetch(BASE + path, { cache: path.startsWith('_astro/') ? 'default' : 'no-cache', priority: 'low' } as RequestInit);
  if (!res.ok) return false;
  const body = await res.arrayBuffer();
  const sum = await crypto.subtle.digest('SHA-256', isPage(path) ? new TextEncoder().encode(withoutDates(new TextDecoder().decode(body))) : body);
  if ([...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, MARK_LENGTH) !== mark) return false;
  await put(at(path, mark), () => new Response(body, { headers: { 'content-type': res.headers.get('content-type') ?? '' } }), path);
  return true;
}

/** What the child may open next is saved first. */
let first: string[] = [];
let looked = 0, busy: Promise<void> | undefined;
/** Recordings are many, so only this much a day. With data saver on, the pages also come a little every day. */
const SOUND_A_DAY = 3_000_000, SAVER_A_DAY = 300_000;
async function save(lang: 'gu' | 'en') {
  const have = await known();
  if (Date.now() - looked > 600_000) {
    const res = await fetch(`${BASE}offline.json`, { cache: 'no-cache' });
    if (!res.ok) return;
    const text = await res.text(); looked = Date.now();
    if (text === JSON.stringify(have.now)) { have.next = undefined; await (await open()).delete(NEXT); }
    else { have.next = JSON.parse(text) as SavedList; await write(NEXT, have.next); }
  }
  const list = have.next ?? have.now;
  if (!list) return;
  const cache = await open(), saved = await keys();
  const todo = new Map([list.shared, list[lang], list[lang === 'gu' ? 'en' : 'gu'], list.sound].flatMap((g) => Object.entries(g)).filter(([p, e]) => !saved.has(at(p, e[0]))));
  const day = new Date().toDateString(), before = await read<{ day: string; pages: number; sound: number }>(SPENT);
  const spent = before?.day === day ? before : { day, pages: 0, sound: 0 };
  const saver = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const kind = (p: string) => (p in list.sound ? 'sound' : 'pages') as 'sound' | 'pages';
  const fits = (p: string) => spent[kind(p)] < (saver ? SAVER_A_DAY : kind(p) === 'sound' ? SOUND_A_DAY : Infinity);
  const pick = () => first.find((p) => todo.has(p) && fits(p)) ?? [...todo.keys()].find(fits);
  let stopped = false; full = false;
  const bringAll = (which: () => string | undefined) => Promise.all(Array.from({ length: 6 }, async () => {
    for (let p = which(); p !== undefined && !stopped; p = which()) {
      const e = todo.get(p)!; todo.delete(p);
      // No internet any more, or the phone is full: what is saved stays, and the next visit goes on from here.
      try { await bring(p, e); spent[kind(p)] += e[1]; if (saver || kind(p) === 'sound') await write(SPENT, spent); } catch { stopped = true; return; }
    }
  }));
  // The code and the pictures first, all of them. So a page that is on this phone never opens without its buttons and speakers.
  await bringAll(() => [...todo.keys()].find((p) => p in list.shared));
  const ready = await keys();
  if (stopped || !Object.entries(list.shared).every(([p, e]) => ready.has(at(p, e[0])))) return;
  await bringAll(pick);
  if (!have.next) return;
  const there = await keys();
  if (!needed(list).every(([p, e]) => there.has(at(p, e[0])))) return;
  // The whole new version is here. From now on it is the one that opens. The one before stays, because a page of it may still be open.
  const old = have.now;
  if (old) await write(OLD, old);
  await write(NOW, list); await cache.delete(NEXT);
  lists = Promise.resolve({ now: list, old });
  const keep = new Set([NOW, OLD, SPENT, ...[list, ...(old ? [old] : [])].flatMap((l) => every(l).map(([p, e]) => at(p, e[0])))]);
  for (const k of there) if (!keep.has(k)) await cache.delete(k);
}
export type State = { have: number; all: number; /** Recordings that are still to come. */ sound: number; full: boolean };
/** How much is on this phone, for the Parents page. */
async function state(): Promise<State> {
  const { now, next } = await known(), list = now ?? next, there = await keys();
  if (!list) return { have: 0, all: 0, sound: 0, full };
  const here = ([p, e]: [string, Entry]) => there.has(at(p, e[0])) || there.has(at(p, entry(next, p)?.[0] ?? ''));
  return { have: needed(list).filter(here).length, all: needed(list).length, sound: Object.entries(list.sound).filter((x) => !here(x)).length, full };
}

/** A sound player asks for a part of the file. */
async function part(req: Request, res: Response): Promise<Response> {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (!m) return res;
  const body = await res.arrayBuffer(), from = Number(m[1]), to = Math.min(m[2] ? Number(m[2]) : Infinity, body.byteLength - 1);
  return new Response(body.slice(from, to + 1), { status: 206, headers: { 'content-type': res.headers.get('content-type') ?? '', 'content-range': `bytes ${from}-${to}/${body.byteLength}` } });
}
async function answer(e: Asks, path: string): Promise<Response> {
  const { now, old, next } = await known(), page = e.request.mode === 'navigate';
  if (page) path = path.replace(/(^|\/)index\.html$/, '$1').replace(/([^/.])$/, '$1/'); // typed by hand, without the last slash
  // A page is saved only when its code and pictures are here, so the newest copy can open at once.
  const newest = page ? await find(next, path) : undefined, mine = newest ?? (await find(now, path)) ?? (page ? undefined : (await find(old, path)) ?? (await find(next, path)));
  // This page has changed, or was taken away, and the new one is not on this phone yet. Then the internet comes first,
  // so a corrected lesson is seen at once, also on a phone that is too full for the new version.
  const outdated = page && mine && !newest && next && entry(now, path)?.[0] !== entry(next, path)?.[0];
  if (mine && !outdated) return part(e.request, mine);
  const list = next ?? now;
  const net = fetch(e.request).then((res) => { if (res.status === 200 && list && path in list.use) e.waitUntil(bring(path, list.use[path]).catch(() => {})); return res; });
  try {
    // No answer after 4 seconds, or an answer that is not the page: what is saved opens.
    const res = mine ? await Promise.race([net, new Promise<undefined>((r) => setTimeout(r, 4000))]) : await net;
    return res && (res.ok || !mine || (res.status === 404 && !entry(next, path))) ? res : mine!;
  } catch {
    if (mine) return mine;
    const no = path.startsWith('en/') ? 'en/offline/' : 'offline/';
    return (page && ((await find(now, no)) ?? (await find(next, no)))) || Response.error();
  }
}

me.addEventListener('install', (e) => e.waitUntil(me.skipWaiting()));
me.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(MINE) && k !== NAME) await caches.delete(k);
  await me.clients.claim();
})()));
me.addEventListener('message', (e) => {
  if (e.data?.save) {
    first = e.data.first ?? [];
    e.waitUntil(busy ??= save(e.data.save).catch(() => {}).finally(() => { busy = undefined; }));
  }
  if (e.data?.ask) e.waitUntil(state().then((s) => e.ports[0]?.postMessage(s)));
});
me.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== me.location.origin || !url.pathname.startsWith(BASE)) return;
  const path = decodeURI(url.pathname.slice(BASE.length));
  if (/^(status\.json|offline\.json|sw\.js|~.*|(en\/)?check\/.*)$/.test(path)) return;
  e.respondWith(answer(e, path));
});
