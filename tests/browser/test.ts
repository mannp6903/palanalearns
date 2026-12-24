// The same tests run twice: once with internet, and once on a phone that saved our pages and then lost the internet.
// Tests with "@online" in their name run only the first way: outside links, loading over the internet, the owner's check desk,
// and where things stand on the screen, which is the same page both ways.
import { test as base, type BrowserContext, type Page } from '@playwright/test';
export { expect, type Page } from '@playwright/test';

/** How much is saved, as the service worker itself tells it. Null when there is no service worker yet. */
export const kept = (page: Page) => page.evaluate(async () => {
  const sw = (await navigator.serviceWorker.getRegistration())?.active;
  if (!sw) return null;
  const { port1, port2 } = new MessageChannel();
  const answer = new Promise<{ have: number; all: number }>((done) => { port1.onmessage = (e) => done(e.data); });
  sw.postMessage({ ask: true }, [port2]);
  return answer;
});
export const allKept = async (page: Page) => { const k = await kept(page); return !!k && k.all > 0 && k.have >= k.all; };
/** Saves everything on this phone, from a page of ours that runs no code and leaves nothing else behind. */
export async function keepAll(context: BrowserContext, address: string) {
  const page = await context.newPage();
  await page.goto(`${address}status.json`);
  await page.evaluate(async () => { await navigator.serviceWorker.register('./sw.js'); (await navigator.serviceWorker.ready).active!.postMessage({ save: 'gu', first: [] }); });
  for (let n = 0; !(await allKept(page)); n++) { if (n > 200) throw new Error('Our pages were not saved on the phone'); await page.waitForTimeout(100); }
  await page.close();
}
export const test = base.extend<{ lost: void }, { noInternet: boolean }>({
  noInternet: [false, { option: true, scope: 'worker' }],
  lost: [async ({ context, noInternet, baseURL }, use) => {
    if (noInternet) { await keepAll(context, baseURL!); await context.setOffline(true); }
    await use();
  }, { auto: true, timeout: 40_000 }],
});
