// Poster, WhatsApp, home screen and Thanks (SPEC section 18 and 19). They always carry the live address, never the test one.
import decodeQR from 'qr/decode.js';
import { readFileSync } from 'node:fs';
import { pretendVoices } from './helpers.ts';
import { expect, test, type Page } from './test.ts';

const LIVE = 'https://palanalearns.com/';
/** Reads the square like a phone that is held in front of it: from the colours, not from our code. */
async function scan(page: Page) {
  const q = (await page.locator('.code').boundingBox())!, edge = q.width * 0.1, picture = await page.screenshot({ clip: { x: q.x - edge, y: q.y - edge, width: q.width + 2 * edge, height: q.height + 2 * edge } });
  const { data, width, height } = await page.evaluate(async (src) => {
    const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d')!; g.drawImage(i, 0, 0);
    return { data: [...g.getImageData(0, 0, c.width, c.height).data], width: c.width, height: c.height };
  }, `data:image/png;base64,${picture.toString('base64')}`);
  return decodeQR({ data: Uint8Array.from(data), width, height });
}
for (const lang of ['', 'en/']) test(`poster: the square opens the live address, on the screen and on paper, and it is one A4 page (${lang || 'gu/'})`, async ({ page }) => {
  await page.goto(`${lang}poster/`); await page.locator('.code').scrollIntoViewIfNeeded(); expect(await scan(page)).toBe(LIVE);
  await expect(page.locator('.sheet')).toContainText('palanalearns.com'); await expect(page.locator('.sheet')).toContainText(lang ? 'This address is not open yet' : 'આ સરનામું હજી ખૂલ્યું નથી');
  await page.emulateMedia({ media: 'print' }); await page.setViewportSize({ width: 794, height: 1123 }); await page.goto(`${lang}poster/`); // A4 at 96 dots an inch
  for (const hidden of ['.top', '.foot', '.tell', '.ribbon']) await expect(page.locator(hidden)).toBeHidden();
  const paper = await page.locator('.sheet').boundingBox(); expect(paper!.x).toBe(0); expect(Math.round(paper!.width)).toBe(794); expect(await scan(page)).toBe(LIVE);
  // A quarter of the square may get dirty on a wall. Here a thumb covers a corner that is not one of the three eyes.
  await page.evaluate(() => { const q = document.querySelector('.code')!.getBoundingClientRect(), d = document.createElement('div'); d.style.cssText = `position:fixed;background:#777;left:${q.x + q.width * 0.68}px;top:${q.y + q.height * 0.72}px;width:${q.width * 0.12}px;height:${q.height * 0.1}px`; document.querySelector('main')!.append(d); });
  expect(await scan(page)).toBe(LIVE);
  const pdf = (await page.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1'); expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  const [, w, h] = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pdf)!; expect([Math.round(+w), Math.round(+h)]).toEqual([595, 842]);
});
test('poster: the button prints', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { document.title = 'printed'; }; }); await page.goto('poster/'); await page.locator('[data-print]').click(); await expect(page).toHaveTitle('printed');
});
test('WhatsApp: a message with the live address, and nothing is contacted before the tap', async ({ page, context }) => {
  const seen: string[] = []; await context.route(/^https?:\/\/(?!localhost)/, (r) => { seen.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: 'WhatsApp' }); });
  await pretendVoices(page);
  for (const [l, words] of [['', 'પલાણા શીખે: બાળકો રમતાં રમતાં શીખે એવી વેબસાઇટ. મફત, ગુજરાતીમાં.'], ['en/', 'Palana Learns: a website where children learn by playing. Free, in Gujarati and English.']]) {
    seen.length = 0; await page.goto(`${l}parents/`); const a = page.locator('[data-share] a, a[data-share]').first(); await expect(a).toBeVisible();
    const to = new URL((await a.getAttribute('href'))!); expect(to.origin + to.pathname).toBe('https://wa.me/'); expect([...to.searchParams]).toEqual([['text', `${words} ${LIVE}`]]);
    expect(seen).toEqual([]); await a.click(); await expect.poll(() => seen.length).toBe(1); expect(seen[0]).toContain('wa.me');
  }
});
test('home screen: name, pictures and start page are right', async ({ page }) => {
  await page.goto('./'); const m = await page.evaluate(async () => (await fetch(document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href)).json()) as { name: string; start_url: string; scope: string; display: string; lang: string; icons: { src: string; sizes: string; purpose: string }[] };
  expect(m).toMatchObject({ start_url: '/', scope: '/', display: 'standalone', lang: 'gu' }); expect(m.name).toContain('પલાણા શીખે'); expect(m.name, 'the test site says so on the phone too').toContain('TEST');
  expect(m.icons.map((i) => [i.sizes, i.purpose])).toEqual([['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]);
  for (const i of [...m.icons, { src: '/icons/apple-180.png', sizes: '180x180' }]) { const png = readFileSync(`site-for-tests${i.src}`); expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.src).toBe(i.sizes); }
  const cdp = await page.context().newCDPSession(page), said = await cdp.send('Page.getAppManifest'); expect(said.errors).toEqual([]);
});
test('Thanks: everything we use from others, with maker, licence and address, and no link', async ({ page }) => {
  for (const l of ['', 'en/']) {
    await page.goto(`${l}credits/`); for (const w of ['Three.js', 'three.js authors', 'MIT', 'threejs.org', 'Permission is hereby granted, free of charge']) await expect(page.locator('main')).toContainText(w);
    await expect(page.locator('main a')).toHaveCount(0); await page.goto(`${l}parents/`); await expect(page.locator('main a[href$="/credits/"]')).toBeVisible(); await expect(page.locator('main a[href$="/poster/"]')).toBeVisible();
  }
});
