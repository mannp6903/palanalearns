// A very small site with our real service worker, in a folder of its own like the test address. The tests can change it,
// break it or switch it off, to see what a phone does when a new version comes. It never touches the real site.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { writeOffline } from '../../scripts/offline-list.ts';

export const HOME_BASE = '/palanalearns/';
/** The day changes with every weekly check. The words are the lesson. */
export const page = (words: string, day = '2026-12-23', more = '') => `<!doctype html><html data-built="${day}"><title>x</title><link rel="stylesheet" href="${HOME_BASE}look.css"><h1>${words}</h1>${more}</html>`;
export async function smallSite(files: Record<string, string | Buffer>) {
  const dir = mkdtempSync(join(tmpdir(), 'palana-'));
  const asked: string[] = []; const wrong = new Map<string, string>(); let slow = 0, code = 200;
  const put = (more: Record<string, string | Buffer>, gone: string[] = []) => { for (const f of gone) rmSync(join(dir, f)); for (const [f, body] of Object.entries(more)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), body); } writeOffline(dir); };
  put(files);
  const TYPE: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', m4a: 'audio/mp4' };
  const server = createServer((req, res) => {
    const path = new URL(req.url!, 'http://x').pathname; asked.push(path);
    const mine = path.startsWith(HOME_BASE), file = mine ? path.slice(HOME_BASE.length).replace(/(^|\/)$/, '$1index.html') : 'other.html';
    setTimeout(() => {
      try {
        const body = !mine ? '<!doctype html><title>other</title><h1>Another project</h1>' : wrong.get(file) ?? readFileSync(join(dir, file));
        res.writeHead(code, { ...(code === 302 ? { location: '/other/' } : {}), 'content-type': TYPE[file.split('.').at(-1)!] ?? 'text/plain', 'cache-control': 'no-cache' }); res.end(body);
      } catch { res.writeHead(404, { 'content-type': 'text/html' }); res.end('<h1>404</h1>'); }
    }, slow);
  });
  await new Promise<void>((done) => server.listen(0, done));
  const root = `http://localhost:${(server.address() as AddressInfo).port}`;
  return { root, address: root + HOME_BASE, asked, wrong, put, slow: (ms: number) => { slow = ms; }, answer: (n: number) => { code = n; },
    close: async () => { server.closeAllConnections(); await new Promise((done) => server.close(done)); rmSync(dir, { recursive: true, force: true }); } };
}
