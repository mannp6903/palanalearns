// A pretend host for the tests. It can do what a bad host does: set a cookie, add a counter to a page, lose a file, or send the wrong page.
import { createServer, type Server } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
export type Trick = 'none' | 'cookie' | 'counter' | 'lost' | 'soft' | 'reports' | 'once';
const TYPE: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
export function host(folder: string, trick: Trick): Promise<{ address: string; close: () => void }> {
  let first = trick === 'once';
  const server: Server = createServer((req, res) => {
    let file = join(folder, decodeURIComponent(new URL(req.url!, 'http://x').pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    let status = existsSync(file) ? 200 : 404;
    if (trick === 'lost' && file.endsWith('b/index.html')) status = 404;
    if (status === 404) { file = join(folder, '404.html'); if (trick === 'soft') status = 200; }
    let body = readFileSync(file);
    if (trick === 'counter' && file.endsWith('b/index.html')) body = Buffer.from(body.toString().replace('</body>', '<script src="https://counter.example/x.js"></script></body>'));
    // Only the very first visitor gets a cookie, and still the older version.
    if (first) { first = false; res.setHeader('set-cookie', '__first=1'); body = Buffer.from('{}'); }
    res.writeHead(status, { 'content-type': TYPE[extname(file)] ?? 'application/octet-stream', ...(trick === 'cookie' && file.endsWith('b/index.html') ? { 'set-cookie': '__bot=1; path=/' } : {}), ...(trick === 'reports' ? { 'report-to': '{"group":"x","endpoints":[{"url":"https://reports.example/"}]}' } : {}) });
    res.end(body);
  });
  return new Promise((done) => server.listen(0, () => done({ address: `http://localhost:${(server.address() as { port: number }).port}/`, close: () => server.close() })));
}
