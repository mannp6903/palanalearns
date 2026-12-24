// A small web server for trying the finished site:  node scripts/serve.ts dist 4321 /
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
const [dir = 'dist', port = '4321', base = '/'] = process.argv.slice(2);
const TYPE: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
/** Packed once and kept, until the file changes. */
const packed = new Map<string, { at: number; body: Buffer }>();
const pack = (file: string, body: Buffer) => { const at = statSync(file).mtimeMs, had = packed.get(file); if (had?.at === at) return had.body; const now = { at, body: gzipSync(body) }; packed.set(file, now); return now.body; };
createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url!, 'http://x').pathname);
  if (path.startsWith(base)) path = path.slice(base.length - 1);
  let file = join(dir, normalize(path).replace(/^(\.\.[/\\])+/, ''));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const found = existsSync(file);
  if (!found) file = join(dir, '404.html');
  const body = readFileSync(file);
  const text = /\.(html|js|css|json|svg|webmanifest)$/.test(file);
  res.writeHead(found ? 200 : 404, { 'content-type': TYPE[extname(file)] ?? 'application/octet-stream', 'cache-control': extname(file) === '.html' ? 'no-cache' : 'max-age=600', ...(text ? { 'content-encoding': 'gzip' } : {}) });
  res.end(text ? pack(file, body) : body);
}).listen(Number(port), () => console.log(`Open http://localhost:${port}${base}`));
