// Photographs the 3D village without kite and child: the still pictures that stand on Home first, and stay on weak phones.
//   node scripts/stills.ts            writes public/village/still-*.webp and place-*.webp
//   node scripts/stills.ts places     writes only place-*.webp
//   node scripts/stills.ts look DIR   writes pictures to look at, with kite and child
// Run it after every change of the models or of src/three/. The camera is the one of the website, so buttons fit on both.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { DRAW_3D } from '../tests/browser/helpers.ts';
import { arrive, MAP_PLACES, type MapPlace, type Point } from '../src/three/view.ts';
import type { Wish } from '../src/three/village.ts';

interface Still { name: string; shape: 'tall' | 'wide'; /** Width and height in dots. */ size: [number, number]; quality: number }
// phone: up to 480px wide. tall: a small tablet, up to 700px wide. wide: everything else.
const STILLS: Still[] = [
  { name: 'phone', shape: 'tall', size: [960, 1200], quality: 0.78 },
  { name: 'tall', shape: 'tall', size: [1416, 1200], quality: 0.76 },
  { name: 'wide', shape: 'wide', size: [2688, 960], quality: 0.76 },
];
// The top of Stages 0 to 3: the place where the flight from Home ends, seen a little lower, so there is sky for the buttons.
// up and back: the camera, in metres from where the flight ends. high: how far up it looks. fov: how much it sees from top to bottom.
interface Seen { side?: number; up: number; back: number; high: number; fov: number; /** The moment: other clouds. */ seconds?: number }
const PLACES: { name: string; size: [number, number]; of: Record<MapPlace, Seen> }[] = [
  { name: 'phone', size: [960, 660], of: { school: { side: -0.6, up: -2, back: -2.6, high: 2.2, fov: 50, seconds: 70 }, lake: { up: -1.2, back: 1, high: 2.7, fov: 42, seconds: 70 }, home: { up: -1.4, back: 0.8, high: 2.2, fov: 41 }, bus: { up: -1.4, back: 0.8, high: 2.2, fov: 41 } } },
  { name: 'wide', size: [2400, 700], of: { school: { side: 1.4, up: -2, back: -3.4, high: 2.1, fov: 51, seconds: 70 }, lake: { side: -0.6, up: -1.2, back: -1.8, high: 2.8, fov: 48, seconds: 70 }, home: { up: -1.4, back: 0.6, high: 2.1, fov: 39 }, bus: { up: -1.4, back: 0.6, high: 2.1, fov: 39 } } },
];
const looking = process.argv[2] === 'look', onlyPlaces = process.argv[2] === 'places', out = looking ? process.argv[3]! : 'public/village'; mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', server: { port: 4391, strictPort: true } }); await server.listen();
const browser = await chromium.launch({ args: DRAW_3D });
try {
  const open = async () => {
    const page = await browser.newPage(); page.on('pageerror', (e) => console.error(String(e)));
    await page.route('**/still.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>still</title>' })); await page.goto('http://localhost:4391/still.html'); return page;
  };
  const first = await open(), second = await open(); // two at a time
  const photo = (wish: Omit<Wish, 'from'>, [w, h]: [number, number], quality: number, seconds = 21, page = first) => page.evaluate(async ({ wish, w, h, quality, seconds }) => {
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
  } else {
    if (!onlyPlaces) for (const { name, shape, size, quality } of STILLS) save(`still-${name}.webp`, await photo({ shape, rich: shape === 'wide', animal: null, bare: true }, size, quality));
    await Promise.all(PLACES.map(async ({ name, size, of }, i) => { for (const place of MAP_PLACES) {
      const { eye: [x, y, z], look: [a, b, c] } = arrive('wide', place), { side = 0, up, back, high, fov, seconds } = of[place], camera = { fov, eye: [x + side, y + up, z + back] as Point, look: [a, b + high, c] as Point };
      save(`place-${place}-${name}.webp`, await photo({ shape: 'wide', rich: true, animal: null, bare: true, camera }, size, 0.7, seconds, i ? second : first));
    } }));
  }
} finally { await browser.close(); await server.close(); }
