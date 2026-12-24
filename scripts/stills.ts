// Photographs the 3D village without kite and child: the still pictures that stand on Home first, and stay on weak phones.
//   node scripts/stills.ts            writes public/village/still-*.webp
//   node scripts/stills.ts look DIR   writes pictures to look at, with kite and child
// Run it after every change of the models or of src/three/. The camera is the one of the website, so buttons fit on both.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { DRAW_3D } from '../tests/browser/helpers.ts';
import type { Wish } from '../src/three/village.ts';

interface Still { name: string; shape: 'tall' | 'wide'; /** Width and height in dots. */ size: [number, number]; quality: number }
// phone: up to 480px wide. tall: a small tablet, up to 700px wide. wide: everything else.
const STILLS: Still[] = [
  { name: 'phone', shape: 'tall', size: [960, 1200], quality: 0.78 },
  { name: 'tall', shape: 'tall', size: [1416, 1200], quality: 0.76 },
  { name: 'wide', shape: 'wide', size: [2688, 960], quality: 0.76 },
];
const looking = process.argv[2] === 'look', out = looking ? process.argv[3]! : 'public/village'; mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', server: { port: 4391, strictPort: true } }); await server.listen();
const browser = await chromium.launch({ args: DRAW_3D });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.error(String(e)));
  await page.route('**/still.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>still</title>' })); await page.goto('http://localhost:4391/still.html');
  const photo = (wish: Omit<Wish, 'from'>, [w, h]: [number, number], quality: number, seconds = 21) => page.evaluate(async ({ wish, w, h, quality, seconds }) => {
    const { load } = await import(/* @vite-ignore */ `${location.origin}/src/three/village.ts`) as typeof import('../src/three/village.ts');
    const canvas = document.createElement('canvas'), v = await load(canvas, { ...wish, from: '/village/' });
    v.resize(w / 2, h / 2, 2); if (!wish.bare && wish.animal) v.far(['lake', 'bus']);
    for (let t = 1; t < seconds * 1000; t += 100) if (t > seconds * 1000 - 5000) v.draw(t); // the bus is back at its stand, no birds
    v.draw(seconds * 1000); const url = canvas.toDataURL('image/webp', quality), n = v.triangles; v.stop(); return { url, n };
  }, { wish, w, h, quality, seconds });
  const save = (name: string, { url, n }: { url: string; n: number }) => { const b = Buffer.from(url.split(',')[1]!, 'base64'); writeFileSync(`${out}/${name}`, b); console.log(`${name}: ${Math.round(b.length / 1000)} KB, ${n} triangles`); };
  if (looking) {
    save('phone.webp', await photo({ shape: 'tall', rich: false, animal: 'mor' }, [780, 1500], 0.9, 8));
    save('new.webp', await photo({ shape: 'tall', rich: false, animal: null }, [780, 1500], 0.9, 8));
    save('wide.webp', await photo({ shape: 'wide', rich: true, animal: 'hathi' }, [2560, 1440], 0.9, 8));
  } else for (const { name, shape, size, quality } of STILLS) save(`still-${name}.webp`, await photo({ shape, rich: shape === 'wide', animal: null, bare: true }, size, quality));
} finally { await browser.close(); await server.close(); }
