import { expect, test, type Page } from './test.ts';
import { readFileSync } from 'node:fs';
import { pretendVoices, said } from './helpers.ts';
import { readHelperMessage } from '../../src/lib/helper-result.ts';

const resources = JSON.parse(readFileSync('src/data/resources.json', 'utf8')) as { id: string; url: string; places: string[] }[];
const used = resources.filter((r) => r.places.length);
const STORY = 'storyweaver-gujarati-stories';
const news = (page: Page, change: Record<string, [string | null, 0 | 1]>, built = '2026-12-23') => page.route('**/status.json', (r) => r.fulfill({ json: { built, links: { ...Object.fromEntries(used.map((u) => [u.id, ['2026-12-23', 1]])), ...change } } }));
const outside = async (page: Page) => { const seen: string[] = []; await page.route(/^https?:\/\/(?!localhost)/, (r) => { seen.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: '<title>Outside</title>outside' }); }); return seen; };

test('an outside link opens our own page first, then opens in the same tab, and Back comes home', async ({ page, context }) => {
  const seen = await outside(page); await news(page, {}); await page.clock.setFixedTime('2026-12-24T10:00:00Z');
  await page.goto('stage/1/'); await page.locator(`[data-link=${STORY}] a`).click();
  await expect(page).toHaveURL(new RegExp(`/go/${STORY}/(\\?tip=[\\w.]+)?$`)); await expect(page.locator('.sign-list li')).not.toHaveCount(0); expect(seen).toEqual([]);
  await page.locator('[data-open]').click(); await expect(page).toHaveTitle('Outside');
  expect(context.pages()).toHaveLength(1); expect(seen[0]).toBe(resources.find((r) => r.id === STORY)!.url);
  await page.goBack(); await expect(page).toHaveURL(new RegExp(`/go/${STORY}/(\\?tip=[\\w.]+)?$`));
});

test('a link shows for 35 days, then hides itself, also on its own page', async ({ page }) => {
  await news(page, {});
  await page.clock.setFixedTime('2027-01-27T06:00:00Z'); await page.goto('stage/1/'); await expect(page.locator(`[data-link=${STORY}]`)).toBeVisible();
  await page.clock.setFixedTime('2027-01-28T06:00:00Z'); await page.goto('stage/1/'); await expect(page.locator('[data-link]:visible')).toHaveCount(0); await expect(page.locator('[data-links]:visible')).toHaveCount(0);
  await page.goto(`go/${STORY}/`); await expect(page.locator('[data-open]')).toBeHidden(); await expect(page.locator('[data-no-link]')).toBeVisible();
  await page.goto('parents/'); await expect(page.locator('[data-link]:visible')).toHaveCount(0); await expect(page.locator('a[href="tel:1098"]')).toBeVisible();
});

test('a link marked moved, changed, dead or not opened hides at once, on every page that has it', async ({ page }) => {
  await news(page, { [STORY]: ['2026-12-23', 0] }); await page.clock.setFixedTime('2026-12-24T10:00:00Z');
  await page.goto('stage/1/'); await expect(page.locator(`[data-link=${STORY}]`)).toBeHidden(); await expect(page.locator('[data-link=kakko-song-super-child]')).toBeVisible();
  await page.goto(`go/${STORY}/`); await expect(page.locator('[data-no-link]')).toBeVisible();
});

test('a phone clock set back does not keep an old link alive', async ({ page }) => {
  await page.route('**/stage/1/', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace(/data-built="[^"]+"/, 'data-built="2027-03-01"') }); });
  await news(page, {}); await page.clock.setFixedTime('2020-01-01T10:00:00Z');
  await page.goto('stage/1/'); await expect(page.locator('[data-link]:visible')).toHaveCount(0);
});

for (const [how, stop] of [['no answer', 'abort'], ['an error', 503]] as const) test(`when the newest link results cannot be read (${how}), no outside link shows, only the app that is on the phone`, async ({ page }) => {
  await pretendVoices(page); await page.route('**/status.json', (r) => (stop === 'abort' ? r.abort() : r.fulfill({ status: stop, body: 'busy' })));
  await page.clock.setFixedTime('2026-12-24T10:00:00Z'); await page.goto('stage/1/'); await expect(page.locator('[data-link]:visible')).toHaveCount(1); await expect(page.locator('[data-link=read-along-by-google-app] [data-phone-note]')).toBeVisible();
  await page.goto(`go/${STORY}/`); await expect(page.locator('[data-no-link]')).toBeVisible(); await expect(page.locator('[data-open]')).toBeHidden();
  await page.clock.setFixedTime('2027-02-20T10:00:00Z'); await page.goto('stage/1/'); await page.waitForTimeout(300); await expect(page.locator('[data-link]:visible')).toHaveCount(0);
});

test('no link shows before the newest link results are here, so a page that was saved long ago never shows a dead link', async ({ page }) => {
  let go = () => {}; const wait = new Promise<void>((done) => { go = done; });
  await page.route('**/status.json', async (r) => { await wait; await r.fulfill({ json: { built: '2026-12-23', links: { ...Object.fromEntries(used.map((u) => [u.id, ['2026-12-23', 1]])), [STORY]: ['2026-12-23', 0] } } }); });
  await page.clock.setFixedTime('2026-12-24T10:00:00Z'); await page.goto('stage/1/'); await page.waitForTimeout(500);
  await expect(page.locator('[data-link]:visible')).toHaveCount(0); await expect(page.locator('[data-no-link]:visible')).toHaveCount(0);
  go(); await expect(page.locator('[data-link=kakko-song-super-child]')).toBeVisible(); await expect(page.locator(`[data-link=${STORY}]`)).toBeHidden();
});

test('without internet the newest results this phone has seen decide about an app: opened again since then, or gone bad', async ({ page, context }) => {
  const app = page.locator('[data-link=read-along-by-google-app]'); await page.clock.setFixedTime('2027-02-01T10:00:00Z');
  await news(page, { 'read-along-by-google-app': ['2027-01-30', 1] }, '2027-01-30'); await page.goto('stage/1/'); await expect(app).toBeVisible(); await context.setOffline(true); await expect(app).toBeVisible(); await expect(app.locator('[data-phone-note]')).toBeVisible();
  await context.setOffline(false); await page.unroute('**/status.json'); await news(page, { 'read-along-by-google-app': ['2027-01-30', 0] }, '2027-02-01'); await page.goto('stage/1/'); await expect(page.locator('[data-link]:visible')).toHaveCount(0);
  await page.unroute('**/status.json'); await page.route('**/status.json', (r) => r.abort()); await page.goto('stage/1/'); await page.waitForTimeout(300); await expect(app).toBeHidden();
});

test('offline: outside links hide, our lessons stay, and a downloaded app says "open it from your phone"', async ({ page, context }) => {
  await pretendVoices(page); await news(page, {}); await page.clock.setFixedTime('2026-12-24T10:00:00Z');
  for (const p of ['stage/1/', 'go/read-along-by-google-app/', 'go/kakko-song-super-child/']) { await page.goto(p); await expect(page.locator('[data-link]:visible').first()).toBeVisible(); await expect(page.getByText('આ ઍપ ફોનમાંથી ખોલો')).toHaveCount(p.includes('kakko') ? 0 : 1); await expect(page.locator('[data-phone-note]:visible')).toHaveCount(0); }
  await page.goto('stage/1/'); await context.setOffline(true);
  await expect(page.locator('[data-link]:visible')).toHaveCount(1); await expect(page.locator('.path a')).toHaveCount(54);
  // Its button stays here and says where to find the app. It must never open the browser's own error page.
  await expect(page.locator('[data-link] [data-phone-note]:visible')).toHaveText('આ ઍપ ફોનમાંથી ખોલો');
  await page.locator('[data-link=read-along-by-google-app] a').click(); await expect(page).toHaveURL(/stage\/1\/$/); await expect.poll(async () => (await said(page)).map((s) => s.text)).toContain('આ ઍપ ફોનમાંથી ખોલો');
  await context.setOffline(false); await page.goto('go/read-along-by-google-app/'); await context.setOffline(true);
  await expect(page.locator('[data-phone-note]')).toBeVisible(); await expect(page.locator('[data-open]')).toBeHidden();
});

// A pretend YouTube player. It answers like the real one, and also tries to do what we never allow.
const PLAYER = `<title>Pretend player</title><script>
  try { window.open('https://bad.example/'); } catch {} try { top.location.href = 'https://bad.example/'; } catch {}
  addEventListener('message', (e) => { if (!String(e.data).includes('listening')) return; const say = (event, info) => parent.postMessage(JSON.stringify({ event, info }), '*');
    say('infoDelivery', { playerState: 1, currentTime: 1, duration: 60, playlistIndex: 2 }); window.end = (how) => how === 'state' ? say('onStateChange', 0) : how === 'next' ? say('infoDelivery', { playlistIndex: 3 }) : say('infoDelivery', { currentTime: 59.6, duration: 60 }); });
</script>player`;
for (const how of ['state', 'time', 'next']) test(`video: plays only after a tap, one at a time, and closes at the end (${how})`, async ({ page, context }) => {
  const seen: string[] = []; await pretendVoices(page); await news(page, {}); await page.clock.setSystemTime('2026-12-24T10:00:00Z');
  await context.route(/^https?:\/\/(?!localhost)/, (r) => { seen.push(r.request().url()); return r.fulfill({ contentType: 'text/html', body: PLAYER }); });
  await page.goto('go/matra-and-barakhadi-rasik-education/'); await page.waitForTimeout(200);
  expect(seen).toEqual([]); await expect(page.locator('iframe')).toHaveCount(0);
  await page.locator('[data-video]').nth(2).click(); await expect(page.locator('iframe')).toHaveCount(1);
  const frame = page.locator('iframe');
  expect(await frame.getAttribute('sandbox')).toBe('allow-scripts allow-same-origin allow-presentation');
  const src = new URL((await frame.getAttribute('src'))!); expect(src.hostname).toBe('www.youtube-nocookie.com'); expect(src.searchParams.get('rel')).toBe('0'); expect(src.searchParams.get('autoplay')).toBeNull();
  const player = page.frames().find((f) => f.url().includes('nocookie'))!; await player.waitForFunction(() => 'end' in window);
  await player.evaluate((h) => { (window as unknown as { end: (x: string) => void }).end(h); }, how).catch(() => {});
  await expect(page.locator('iframe')).toHaveCount(0); await expect(page.locator('[data-after]')).toBeVisible();
  expect(context.pages()).toHaveLength(1); expect(page.url()).toContain('/go/matra'); expect(seen.filter((s) => !s.startsWith('https://www.youtube-nocookie.com/'))).toEqual([]);
});
test('video: when the signal drops, the player keeps its Close button. When the link went bad, the player stops', async ({ page, context }) => {
  await outside(page); await news(page, {}); await page.clock.setSystemTime('2026-12-24T10:00:00Z'); await page.goto('go/kakko-song-super-child/');
  await page.locator('[data-video]').click(); await expect(page.locator('iframe')).toHaveCount(1);
  await context.setOffline(true); await expect(page.locator('[data-shut]')).toBeVisible(); await expect(page.locator('iframe')).toHaveCount(1);
  await page.locator('[data-shut]').click(); await expect(page.locator('iframe')).toHaveCount(0); await expect(page.locator('[data-video]')).toBeHidden();
  await expect(page.locator('[data-when=offline]')).toBeVisible(); await expect(page.locator('[data-when=online]:visible')).toHaveCount(0);
  await context.setOffline(false); await expect(page.locator('[data-video]')).toBeVisible(); await page.locator('[data-video]').click(); await expect(page.locator('iframe')).toHaveCount(1);
  await page.unroute('**/status.json'); await news(page, { 'kakko-song-super-child': ['2026-12-23', 0] });
  await page.evaluate(() => dispatchEvent(new Event('online'))); await expect(page.locator('iframe')).toHaveCount(0); await expect(page.locator('[data-video]')).toBeHidden(); await expect(page.locator('[data-no-link]')).toBeVisible();
});
test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('no link shows when the phone cannot check it', async ({ page }) => {
    for (const p of ['stage/1/', 'parents/', `go/${STORY}/`, 'en/stage/1/']) { await page.goto(p); await expect(page.locator('[data-link]')).not.toHaveCount(0); await expect(page.locator('[data-link]:visible')).toHaveCount(0); }
  });
});
test('video: the close button takes the player away', async ({ page }) => {
  await outside(page); await news(page, {}); await page.clock.setSystemTime('2026-12-24T10:00:00Z'); await page.goto('go/kakko-song-super-child/');
  await page.locator('[data-video]').click(); await expect(page.locator('iframe')).toHaveCount(1); await page.locator('[data-shut]').click(); await expect(page.locator('iframe')).toHaveCount(0); await expect(page.locator('[data-video]')).toBeVisible();
});

test('check desk: the helper\'s message can be read, and an old mark keeps its own day', async ({ page }) => {
  await outside(page); await page.clock.setFixedTime('2026-12-28T10:00:00Z'); await page.goto('en/check/');
  await page.locator('[data-helper=navodaya-vidyalaya] input[value=opened]').check();
  await page.clock.setFixedTime('2026-12-30T10:00:00Z'); await page.reload();
  await expect(page.locator('[data-helper=navodaya-vidyalaya] input[value=opened]')).not.toBeChecked(); await expect(page.locator('[data-helper=navodaya-vidyalaya] [data-marked]')).toHaveText('2026-12-28: Opened');
  await page.locator('[data-helper=mysy] input[value=not-opened]').check(); await page.reload(); await expect(page.locator('[data-helper=mysy] input[value=not-opened]')).toBeChecked();
  await page.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined })); await page.locator('[data-send]').click();
  const address = (id: string) => resources.find((r) => r.id === id)!.url;
  expect(readHelperMessage(await page.locator('[data-out]').inputValue(), resources, '2026-12-30')).toEqual([{ day: '2026-12-28', mark: 'opened', id: 'navodaya-vidyalaya', url: address('navodaya-vidyalaya') }, { day: '2026-12-30', mark: 'not-opened', id: 'mysy', url: address('mysy') }]);
});
test('check desk: the owner gets the whole file back, with the new ticks and everything that was already in it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']); await page.goto('en/check/');
  await page.locator('[data-copy]').click(); await expect(page.locator('[data-message]')).toHaveText('First write your initials and the date.');
  await page.locator('[data-who]').fill('AB'); await page.locator('[data-when]').fill('2026-12-30');
  for (const wrong of ['', '{}', '{"links":']) { await page.locator('[data-paste]').fill(wrong); await page.locator('[data-copy]').click(); await expect(page.locator('[data-message]')).toContainText('This is not the whole file.'); await expect(page.locator('[data-out]')).toBeHidden(); }
  const before = { links: { mysy: { approvedBy: 'CD', approvedOn: '2026-12-29', approvedUrl: 'x' } }, lines: { 'ui.home': { approvedBy: 'CD', approvedOn: '2026-12-29', approvedText: 'ઘર' } }, safety: {}, recordings: {}, facts: {}, helplines: {} };
  await page.locator('[data-paste]').fill(JSON.stringify(before));
  await page.locator('[data-tick=links][data-id=kakko-song-super-child]').check(); await page.locator('[data-watched=kakko-song-super-child]').check();
  await page.locator('summary', { hasText: /^letter/ }).click(); await page.locator('details[open] [data-tick-all]').click(); await page.locator('[data-copy]').click();
  const block = JSON.parse(await page.locator('[data-out]').inputValue());
  expect(block.links['kakko-song-super-child']).toEqual({ approvedBy: 'AB', approvedOn: '2026-12-30', approvedUrl: resources.find((r) => r.id === 'kakko-song-super-child')!.url, watchedOn: '2026-12-30' });
  expect(block.links.mysy).toEqual(before.links.mysy); expect(Object.keys(block.links)).toHaveLength(2);
  expect(block.lines['ui.home']).toEqual(before.lines['ui.home']); expect(Object.keys(block.lines)).toHaveLength(1 + Object.keys(JSON.parse(readFileSync('src/i18n/gu.json', 'utf8'))).filter((k) => k.startsWith('letter.')).length); expect(block.lines['letter.ga'].approvedText).toBe('ગ');
  await expect(page.locator('[data-tick=lines][data-id="ui.switch"]')).toHaveAttribute('data-value', '{"approvedText":"ગુજરાતી"}');
});
test('the test site is hidden from search and says TEST', async ({ page }) => { await page.goto('./'); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/); await expect(page.locator('.ribbon')).toBeVisible(); });
