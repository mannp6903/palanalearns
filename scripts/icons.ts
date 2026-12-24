// Draws the pictures for the phone's home screen from our own kite:  node scripts/icons.ts
// Run it again only when the kite changes. The finished pictures are kept in public/icons/.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
mkdirSync('public/icons', { recursive: true });
const kite = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-128L112-12 0 126z" fill="#A80D4F"/><path d="M0-128L-112-12 0 126z" fill="#C4125F"/><path d="M0-128v254" stroke="#8E0A42" stroke-width="5"/><path d="M-110-12Q0-64 110-12" fill="none" stroke="#FFB81C" stroke-width="9" stroke-linecap="round"/><path d="M0-128l26 27q-26 12-52 0z" fill="#FFB81C"/><path d="M0 126q26 20 2 40t6 30" fill="none" stroke="#14274A" stroke-width="7" stroke-linecap="round"/><path d="M4 146l-22-11v22zM4 146l22-11v22z" fill="#FFB81C"/><path d="M4 184l-20-10v20zM4 184l20-10v20z" fill="#1E7B45"/></g>`;
const sky = '<rect width="512" height="512" fill="#8FD0F2"/><path d="M0 330q90-60 190-10t170-20 152 20v192H0z" fill="#B9E3F8"/>';
// The round one keeps the kite in the middle, because a phone may cut the edges off.
const pictures: [file: string, size: number, svg: string][] = [['192.png', 192, sky + kite(256, 224, 1.28)], ['512.png', 512, sky + kite(256, 224, 1.28)], ['round-512.png', 512, sky + kite(256, 236, 0.95)], ['apple-180.png', 180, sky + kite(256, 224, 1.18)]];
const browser = await chromium.launch();
for (const [file, size, svg] of pictures) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" style="display:block">${svg}</svg>`);
  await page.screenshot({ path: `public/icons/${file}` }); await page.close();
}
await browser.close();
