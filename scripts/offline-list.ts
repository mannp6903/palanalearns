// Makes offline.json (what a phone saves) and sw.js (the service worker) for a finished site.
import { createHash } from 'node:crypto';
import { globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';
import { isPage, MARK_LENGTH, withoutDates, type Entry, type SavedList } from '../src/lib/offline.ts';
import { ALL_LESSONS } from '../src/lib/path.ts';

/** The address of a file, after the base: lesson/ga/index.html is lesson/ga/ */
export const pathOf = (file: string) => file.replace(/(^|\/)index\.html$/, '$1');
/** Bigger code than this is Three.js, for the village and the lesson models. A phone saves it, and the models and pictures in village/ and models/, only after it has used them. */
const BIG = 200 * 1024;
/**
 * Where a file belongs, or null when it is never saved. Pages before an outside link are never saved,
 * so an old copy can never send a child to a link that has gone bad. The link results must always be new.
 */
export function groupOf(file: string, size: number): keyof SavedList | null {
  if (/^(status\.json|offline\.json|files\.json|sw\.js|404\.html)$/.test(file) || /^(en\/)?(go|check)\//.test(file)) return null;
  if (file.startsWith('audio/')) return /\.m4a$/.test(file) ? 'sound' : null;
  if (file.endsWith('.html')) return file.startsWith('en/') ? 'en' : 'gu';
  // The still village: the picture for a phone comes first, the two for wider windows after the lessons (a phone can be turned without internet too).
  // The field at the bottom of every page goes the same way, and so do the places on top of the stages: their wide pictures only after a computer has used them.
  if (file.startsWith('village/')) return /^village\/(still|land)-phone\./.test(file) ? 'shared' : /^village\/(still-|land-|place-\w+-phone)/.test(file) ? 'gu' : 'use';
  return size > BIG || file.startsWith('models/') ? 'use' : 'shared';
}
/** What a child needs first comes first: Home, the animals, Help, the page for "no internet", then the lessons in their order. */
const FIRST = ['', 'animals/', 'help/', 'offline/', ...ALL_LESSONS.map((id) => `lesson/${id}/`), 'party/', 'road/', 'stage/', 'make/', 'love/', 'school/', 'explore/', 'parents/'];
export function placeInLine(path: string): number {
  const p = path.replace(/^en\//, ''), exact = FIRST.indexOf(p);
  if (exact >= 0) return exact;
  const part = FIRST.indexOf(`${p.split('/')[0]}/`);
  return part >= 0 ? part : FIRST.length;
}
export const markOf = (path: string, body: Uint8Array) => createHash('sha256').update(isPage(path) ? withoutDates(Buffer.from(body).toString('utf8')) : body).digest('hex').slice(0, MARK_LENGTH);

export function makeList(folder: string): SavedList {
  const list: SavedList = { shared: {}, gu: {}, en: {}, sound: {}, use: {} };
  const files = globSync(`${folder}/**/*`).filter((f) => statSync(f).isFile()).map((f) => f.slice(folder.length + 1).replaceAll('\\', '/'));
  const rows = files.flatMap((file) => {
    const body = readFileSync(`${folder}/${file}`), group = groupOf(file, body.length);
    if (!group) return [];
    const path = pathOf(file), size = /\.(html|js|css|json|svg|txt|webmanifest)$/.test(file) ? gzipSync(body).length : body.length;
    return [{ group, path, entry: [markOf(path, body), size] as Entry }];
  });
  rows.sort((a, b) => placeInLine(a.path) - placeInLine(b.path) || (a.path < b.path ? -1 : 1));
  for (const r of rows) list[r.group][r.path] = r.entry;
  // Recordings in the order in which the lessons need them.
  const need = new Map<string, number>();
  for (const path of Object.keys(list.gu).filter(isPage)) for (const m of readFileSync(`${folder}/${path}index.html`, 'utf8').matchAll(/audio\/[\w./-]+\.m4a/g)) if (!need.has(m[0])) need.set(m[0], need.size);
  list.sound = Object.fromEntries(Object.entries(list.sound).sort(([a], [b]) => (need.get(a) ?? 1e6) - (need.get(b) ?? 1e6)));
  return list;
}
/** One file without imports, because old phones cannot load a service worker in parts. */
export function workerCode(): string {
  const read = (f: string) => readFileSync(f, 'utf8');
  const all = ['src/lib/offline.ts', 'src/client/sw.ts'].map((f) => read(f).replace(/^import .*;$/gm, '').replace(/^export /gm, '')).join('\n');
  return ts.transpileModule(all, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, removeComments: true } }).outputText;
}
export function writeOffline(folder: string): { files: number; bytes: number } {
  const list = makeList(folder);
  writeFileSync(`${folder}/offline.json`, JSON.stringify(list));
  writeFileSync(`${folder}/sw.js`, workerCode());
  const all = [list.shared, list.gu, list.en].flatMap((g) => Object.values(g));
  return { files: all.length, bytes: all.reduce((s, e) => s + e[1], 0) };
}
