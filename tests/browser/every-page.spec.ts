import { readFileSync } from 'node:fs';
import { expect, test } from './test.ts';
import { problemsOn } from './controls.ts';
import { doCard, pretendVoices, remember } from './helpers.ts';
import { ALL_LESSONS } from '../../src/lib/path.ts';
import { CHILD_PAGES, PAGES } from './pages.ts';

const child = { start: 'ga', done: ['ga', 'ma', 'na'], traces: { ga: [[10, 10, 90, 90]] } };
// The pages are shared out over a few tests, so they run side by side. Without internet, offline.spec.ts looks at every page.
const share = <T>(list: T[], n: number) => Array.from({ length: n }, (_, i) => list.filter((_, j) => j % n === i));

share(PAGES, 12).forEach((pages, i) => test(`no cookies and no other website, on every page (${i + 1} of 12) @online`, async ({ page, context }) => {
  test.setTimeout(60_000); // it waits on each page until nothing more is asked for
  const outside: string[] = [], errors: string[] = [];
  page.on('request', (r) => { if (!/^(http:\/\/localhost:4322\/|data:|blob:)/.test(r.url())) outside.push(`${page.url()} -> ${r.url()}`); });
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`); });
  await pretendVoices(page); await remember(page, 'mor', child);
  for (const p of pages) { await page.goto(p); await page.waitForLoadState('networkidle'); }
  expect(outside).toEqual([]); expect(errors).toEqual([]); expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
}));

share(CHILD_PAGES, 8).forEach((pages, i) => test(`buttons, text and Help, on every page (${i + 1} of 8) @online`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child);
  const problems: string[] = [];
  for (const p of pages) { await page.goto(p); await page.waitForTimeout(80); problems.push(...(await problemsOn(page, p))); }
  expect(problems).toEqual([]);
}));

// 640 is a short phone. The pictures get bigger just above 640, 730 and 800 (src/styles/lesson.css), so these are the tightest heights of all.
const HEIGHTS = [640, 641, 731, 801];
// Many phones show only about 640px of a page. Nothing on a card may be out of sight, because a small child does not know how to scroll.
share(ALL_LESSONS.flatMap((id) => [`lesson/${id}/`, `en/lesson/${id}/`]), 4).forEach((pages, i) => test(`every card fits on the screen, with Next in sight, on a short phone too (${i + 1} of 4) @online`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  const problems: string[] = [];
  for (const p of pages) {
    await page.setViewportSize({ width: 360, height: 640 }); await page.goto(p);
    for (const height of HEIGHTS) { await page.setViewportSize({ width: 360, height }); problems.push(...(await page.evaluate((where) => {
      const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[]; const out: string[] = [];
      for (const c of cards) {
        for (const x of cards) x.hidden = x !== c;
        const next = document.querySelector('[data-next]')!.getBoundingClientRect();
        if (box.scrollHeight > box.clientHeight + 1) out.push(`${where} card ${cards.indexOf(c) + 1}: ${box.scrollHeight - box.clientHeight}px too tall`);
        if (next.bottom > innerHeight || document.documentElement.scrollHeight > innerHeight) out.push(`${where} card ${cards.indexOf(c) + 1}: Next is out of sight`);
      }
      return out;
    }, `${p} at ${height}px`))); }
  }
  expect(problems).toEqual([]);
}));

// The same after an answer: a hint or some praise comes under the card, and it must be readable to its last word.
share(ALL_LESSONS.flatMap((id) => [`lesson/${id}/`, `en/lesson/${id}/`]), 4).forEach((pages, i) => test(`every hint after an answer fits on the screen, on a short phone too (${i + 1} of 4) @online`, async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} });
  const problems: string[] = [];
  for (const p of pages) {
    const words = JSON.parse(readFileSync(`src/i18n/${p.startsWith('en/') ? 'en' : 'gu'}.json`, 'utf8')) as Record<string, string>;
    // These come only after drawing or after a program has run, so they are written on the card here. All others come from real taps.
    const later = { trace: ['yes.2', 'try.good'], memory: ['do.compare'], arrows: ['try.wall', 'try.more'] };
    for (const height of HEIGHTS) {
      await page.setViewportSize({ width: 360, height }); await page.goto(p);
      problems.push(...(await page.evaluate(([where, hints]) => {
        const box = document.querySelector<HTMLElement>('.cards')!, cards = [...box.children] as HTMLElement[], out: string[] = [];
        // The starting game has no hints: a tap there leads on at once.
        for (const c of cards.filter((x) => !x.classList.contains('card-game'))) {
          for (const x of cards) x.hidden = x !== c;
          const note = c.querySelector<HTMLElement>('[data-note]'), tap = (b?: Element | null) => (b as HTMLElement | null | undefined)?.click();
          const look = () => {
            const over = Math.max(box.scrollHeight - box.clientHeight, note ? Math.round(note.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom) : 0);
            if (over > 1) out.push(`${where} card ${cards.indexOf(c) + 1} (${c.dataset.card}): ${over}px too tall with "${note?.textContent}"`);
          };
          for (const h of hints[c.dataset.card!] ?? []) { note!.textContent = h; look(); }
          tap(c.querySelector('[data-option]:not([data-right])')); look();
          for (const b of c.querySelectorAll('[data-option][data-right]')) { tap(b); look(); }
          tap(c.querySelector('[data-said]')); look();
          const order = c.querySelector<HTMLElement>('[data-order]');
          if (order) {
            const line = (JSON.parse(order.dataset.order!) as string[][])[0][1].split(' '), free = () => [...order.querySelectorAll<HTMLButtonElement>('.word-button')].filter((b) => !b.disabled);
            for (const w of line) { tap(free().find((b) => b.textContent !== w)); look(); tap(free().find((b) => b.textContent === w)); look(); }
          }
        }
        return out;
      }, [`${p} at ${height}px`, Object.fromEntries(Object.entries(later).map(([k, v]) => [k, v.map((x) => words[x])]))] as const)));
    }
  }
  expect(problems).toEqual([]);
}));

test('very big letters: a card may be too tall then, but the hint comes into sight by itself @online', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: ['ga'], traces: {} }); await page.setViewportSize({ width: 360, height: 640 }); await page.goto('en/lesson/ai-3/');
  await page.addStyleTag({ content: '.cards * { font-size: 30px !important }' }); await page.locator('[data-next]').click(); const card = page.locator('.card:not([hidden])');
  expect(await page.locator('.cards').evaluate((b) => b.scrollHeight - b.clientHeight), 'this card must be too tall for this test').toBeGreaterThan(40);
  await card.locator('[data-option]:not([data-right])').first().click();
  await expect.poll(() => card.locator('[data-note]').evaluate((n) => Math.round(n.getBoundingClientRect().bottom - n.closest('.cards')!.getBoundingClientRect().bottom))).toBeLessThanOrEqual(1);
});

// The same rules on everything that opens later: each lesson card, each question, each step of the kite game, a video.
for (const lang of ['', 'en/']) {
  // Lessons that together have every kind of card, before and after the child has answered.
  for (const ids of [['ja', 'words-2', 'nna', 'bara-i'], ['bara-all', 'num-4', 'num-5', 'num-6'], ['num-7', 'story-3', 'en-2', 'en-5', 'en-8'], ['me-ask', 'me-again', 'safe-body', 'safe-phone', 'safe-tease', 'safe-sad'],
    ['sci-1', 'sci-4', 'tool-1', 'tool-2', 'safe-fake'], ['code-1', 'code-2', 'code-4', 'code-6'], ['ai-3', 'ai-4', 'next-4', 'next-5']]) test(`@online buttons and speakers on every card of ${ids.join(', ')} (${lang || 'gu/'})`, async ({ page }) => {
    test.setTimeout(60_000);
    await pretendVoices(page); await remember(page, 'mor', { start: 'ga', done: [...ALL_LESSONS], traces: {} });
    const problems: string[] = [];
    for (const id of ids) {
      await page.goto(`${lang}lesson/${id}/`);
      for (let i = 1; ; i++) {
        await page.waitForTimeout(320); problems.push(...(await problemsOn(page, `${lang}${id} card ${i}`)));
        if (await doCard(page) === 'surprise') break;
        problems.push(...(await problemsOn(page, `${lang}${id} card ${i}, answered`))); await page.locator('[data-next]').click();
      }
    }
    expect(problems).toEqual([]);
  });
  test(`buttons and speakers in questions, the starting game, the poster and a video (${lang || 'gu/'}) @online`, async ({ page }) => {
    test.setTimeout(60_000);
    const problems: string[] = []; const look = async (where: string) => { problems.push(...(await problemsOn(page, lang + where))); };
    await pretendVoices(page); await page.route(/^https?:\/\/(?!localhost)/, (r) => r.fulfill({ contentType: 'text/html', body: 'player' }));
    await page.goto(`${lang}animals/`); await page.locator('[data-animal=mor] a').click();
    for (let i = 1; i <= 6; i++) { await expect(page.locator('.card:not([hidden])')).toHaveAttribute('data-game', String(i)); await page.waitForTimeout(320); await look(`starting game ${i}`); if (i < 6) await page.locator('.card:not([hidden]) [data-right]').click(); }
    await page.evaluate(() => { localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga'], traces: { ga: [[10, 10, 90, 90]] }, easier: true })); });
    await page.goto(`${lang}`); await look('Home, something easier');
    await page.goto(`${lang}animals/`); await page.locator('[data-ask]').click(); await expect(page.locator('dialog[open]')).toBeVisible(); await look('question: start again');
    await page.goto(`${lang}lesson/ma/`); await page.evaluate(() => document.querySelector<HTMLDialogElement>('[data-day]')!.showModal()); await look('well done for today');
    await page.goto(`${lang}stage/1/#made`); await look('poster');
    for (const b of await page.locator('[data-fold]').all()) { await b.click(); await look('a part of Stage 1'); }
    await page.goto(`${lang}stage/3/`); await page.locator('[data-door]').click(); await look('the door for bigger children');
    await page.goto(`${lang}school/9/`); await page.locator('[data-door]').click(); await look('exams');
    await page.goto(`${lang}`); for (const p of ['act', 'show']) { await page.locator(`[data-open=${p}]`).click(); await look(`today: ${p}`); await page.locator(`[data-mark=${p}]`).click(); }
    await page.goto(`${lang}make/story/`); for (const b of await page.locator('[data-tab]').all()) { await b.click(); await look('story maker'); }
    for (let i = 0; i < 4; i++) await page.locator('[data-on]').click(); await look('story, finished');
    await page.goto(`${lang}make/talk/?t=900`); for (const n of [3, 2, 1]) { for (let i = 0; i < n; i++) await page.locator('section:not([hidden]) > .stack [data-choice]').nth(i).click(); await look(`talk: choose ${n}`); await page.locator('[data-on]').click(); }
    await look('talk, ready'); await page.locator('[data-start]').click(); await look('talk, speaking'); await expect(page.locator('[data-after]')).toBeVisible(); await look('talk, finished');
    await page.goto(`${lang}go/kakko-song-super-child/`); await look('before the video'); await page.locator('[data-video]').click(); await look('video');
    await page.evaluate(() => { document.querySelector<HTMLElement>('[data-screen]')!.hidden = true; document.querySelector<HTMLElement>('[data-after]')!.hidden = false; }); await look('after the video');
    expect(problems).toEqual([]);
  });
  test(`buttons and speakers in every step of the kite game (${lang || 'gu/'})`, async ({ page }) => {
    const problems: string[] = []; const look = async (where: string) => { await page.waitForTimeout(60); problems.push(...(await problemsOn(page, `${lang}kite: ${where}`))); };
    await pretendVoices(page); await remember(page, 'mor', { start: 'stage-3', done: [], traces: {} });
    await page.goto(`${lang}make/kite-game/?t=300`); await look('first'); await page.locator('[data-play]').click();
    await expect(page.locator('[data-rule=wind]')).toBeVisible(); await look('change'); await page.locator('[data-next]').click();
    await look('guess'); await page.locator('[data-guess=same]').click(); await expect(page.locator('[data-next]')).toBeVisible(); await look('what did you see'); await page.locator('[data-next]').click();
    await look('make it yours'); await page.locator('[data-next]').click(); await look('show someone');
    expect(problems).toEqual([]);
  });
}

share(CHILD_PAGES.filter((p) => !p.startsWith('en/')), 8).forEach((pages, i) => test(`the language switch works on every page, both ways (${i + 1} of 8) @online`, async ({ page }) => {
  await remember(page, 'mor', child);
  for (const p of pages) {
    await page.goto(p); await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
    await page.locator('[data-switch]').click(); await expect(page).toHaveURL(`http://localhost:4322/en/${p}`); await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('[data-switch]').click(); await expect(page).toHaveURL(`http://localhost:4322/${p}`); await expect(page.locator('html')).toHaveAttribute('lang', 'gu');
  }
}));

test('Home remembers English', async ({ page }) => {
  await page.goto('./'); await page.locator('[data-switch]').click(); await expect(page).toHaveURL(/\/en\/$/);
  await page.goto('./'); await expect(page).toHaveURL(/\/en\/$/);
  await page.locator('[data-switch]').click(); await expect(page).toHaveURL('http://localhost:4322/');
});

test('Help has the right numbers in both languages, and 1930 is on the Parents page', async ({ page }) => {
  for (const l of ['', 'en/']) {
    await page.goto(`${l}help/`); expect(await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual(['tel:1098', 'tel:112', 'tel:14416']);
    await page.goto(`${l}parents/`); expect(await page.locator('a[href^="tel:"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')))).toEqual(['tel:1098', 'tel:112', 'tel:14416', 'tel:1930']);
  }
});

test('speakers show when there is sound', async ({ page }) => { await pretendVoices(page); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(5); await expect(page.locator('[data-read-all]')).toBeVisible(); });
test('speakers hide when the phone has no voice at all', async ({ page }) => { await pretendVoices(page, 'none'); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(0); await expect(page.locator('[data-read-all]')).toBeHidden(); });
test('an English voice never reads Gujarati, and the word is shown instead', async ({ page }) => {
  await pretendVoices(page, 'english'); await page.goto('help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(0);
  await page.goto('en/help/'); await expect(page.locator('[data-say]:visible')).toHaveCount(5);
  await page.addInitScript(() => localStorage.setItem('palana:last', 'mor')); await page.goto('lesson/ga/');
  await expect(page.locator('.card:not([hidden]) .only-silent')).toBeVisible();
  // "Find the letter" is a question in sound. Without sound the letter is written.
  await page.evaluate(() => localStorage.setItem('palana:a:mor', JSON.stringify({ start: 'ga', done: ['ga'], traces: {} }))); await page.goto('lesson/ma/');
  while ((await page.locator('.card:not([hidden])').getAttribute('data-card')) !== 'find') await page.locator('[data-next]').click();
  await expect(page.locator('.card:not([hidden]) .only-silent')).toHaveText('મ');
  expect(await page.evaluate(() => (window as unknown as { __said: { text: string }[] }).__said.filter((s) => /[\u0A80-\u0AFF]/.test(s.text)))).toEqual([]);
});
test('"Listen" reads the top buttons one by one', async ({ page }) => {
  await pretendVoices(page); await page.goto('help/'); await page.locator('[data-read-all]').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: { text: string; lang: string }[] }).__said.map((s) => `${s.lang} ${s.text}`))).toEqual(['gu-IN ઘર', 'en-US English', 'gu-IN મદદ']);
});
test('nothing speaks or plays before a tap', async ({ page }) => { await pretendVoices(page); await page.goto('./'); await page.waitForTimeout(400); expect(await page.evaluate(() => (window as unknown as { __said: unknown[] }).__said.length)).toBe(0); });

test.describe('reduce motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('things appear without moving', async ({ page }) => {
    await remember(page, 'mor', child);
    for (const p of ['./', 'lesson/ja/']) { await page.goto(p); expect(await page.evaluate(() => document.getAnimations().length)).toBe(0); }
  });
});

test('on English pages the letters and words are still spoken in Gujarati', async ({ page }) => {
  await pretendVoices(page); await remember(page, 'mor', child); await page.goto('en/lesson/ja/'); await page.locator('.card:not([hidden]) [data-meet]').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: { text: string; lang: string }[] }).__said.map((s) => `${s.lang} ${s.text}`))).toContain('gu-IN જમરૂખ');
});

test('the button check itself finds a missing speaker, a small button, a missing picture and a cross', async ({ page }) => {
  await pretendVoices(page); await page.goto('help/'); expect(await problemsOn(page, 'x')).toEqual([]);
  await page.evaluate(() => { document.querySelectorAll('main a')[0].parentElement!.querySelector('.say')!.remove(); const b = document.createElement('button'); b.textContent = '✗ ઘરઘર'; b.style.width = '30px'; document.querySelector('main')!.append(b); });
  const found = (await problemsOn(page, 'x')).join('\n');
  for (const p of [/no speaker says "(?!✗)/, /no speaker says "✗/, /too small/, /no picture/, /a cross/]) expect(found).toMatch(p);
});
