// Makes docs/audio-script.md from the word files, so the list to record is never out of date.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gujaratiLines, spokenLang, type WordFile } from '../src/lib/words.ts';

const USE: Record<string, string> = {
  site: 'Name of the site', ui: 'Buttons on every page', home: 'Home', animals: 'Choosing an animal', animal: 'Animal names', do: 'What to do on a card', yes: 'Praise', try: 'Kind help after a miss',
  start: 'Starting game', lesson: 'End of a lesson', letter: 'Letter sounds', word: 'Picture words and reading words', line: 'Starting game', en: 'English inside the starting game', stage1: 'Stage 1', stage: 'Stage page', skill: 'World-class skills',
  made: 'I made this', day: 'End of the day', go: 'Before an outside website', sign: 'Signs on links', video: 'Videos', link: 'Names of links', make: 'Make something', kite: 'Kite game', help: 'Help page', parents: 'Parents page', fact: 'Parents page. Record only after a school confirms it',
};
export const SILENT = /^(desk|test|pic)\.|^site\.about$/;
export function audioScript(gu: WordFile, en: WordFile): string {
  const row = (n: number, key: string, lang: 'gu' | 'en', text: string) => `| ${n} | \`${lang}/${key}.m4a\` | ${text} | ${USE[key.split('.')[0]] ?? ''} | ${existsSync(`public/audio/${lang}/${key}.m4a`) ? 'yes' : 'no'} |`;
  const g = gujaratiLines(gu, en).filter(([k]) => !SILENT.test(k));
  const e = Object.entries(gu).filter(([k, v]) => !SILENT.test(k) && spokenLang(v) === 'en');
  const seconds = Math.round(g.reduce((s, [, v]) => s + 1 + v.length / 11, 0) / 60);
  // What a child who cannot read needs comes first.
  const early = (k: string) => /^(letter|word|line|do|yes|try|start|lesson|home|animals|animal|ui)\./.test(k);
  const first = g.filter(([k]) => early(k)), later = g.filter(([k]) => !early(k));
  let n = 0;
  const head = '| No. | File name | Line | Where it is used | Recorded |\n|---|---|---|---|---|';
  return `# Audio to record

Made automatically by \`npm run audio-script\`. Do not edit by hand.

**Approve the lines first, then record**, so nobody records twice. If a line changes later, its recording is not played any more.

How: a quiet room, one person, a warm and slow voice, phone about 20 cm from the mouth. One file for each line, saved with the exact file name below, in \`public/audio/\`.

There are ${g.length} Gujarati lines, about ${seconds} minutes of speaking in all. **Record the first list first.** A child who cannot read needs those ${first.length} lines most.

## Gujarati, first

${head}
${first.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## Gujarati, after that

${head}
${later.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## English words inside Gujarati lessons

The phone's own English voice reads these if there is no recording.

${head}
${e.map(([k, v]) => row(++n, k, 'en', v)).join('\n')}

The English pages use the same Gujarati recordings for the letters and words, and the phone's English voice for the rest.
`;
}
/** The list of Gujarati lines inside docs/review-list.md, between the two marks. */
const [FROM, TO] = ['<!-- lines: made by npm run audio-script -->', '<!-- end of lines -->'];
export function withLines(review: string, gu: WordFile, en: WordFile): string {
  const lines = gujaratiLines(gu, en).filter(([k]) => !/^(desk|test)\./.test(k));
  const groups = [...new Set(lines.map(([k]) => k.split('.')[0]))];
  const list = groups.map((g) => `**${{ ...USE, pic: 'Names of pictures, for children who use a screen reader' }[g] ?? g}**\n\n| Gujarati | Meaning |\n|---|---|\n${lines.filter(([k]) => k.split('.')[0] === g).map(([k, v]) => `| ${v} | ${k === 'ui.switch' ? 'Gujarati (the language button on English pages)' : en[k]} |`).join('\n')}`).join('\n\n');
  return `${review.slice(0, review.indexOf(FROM))}${FROM}\n${lines.length} lines.\n\n${list}\n${review.slice(review.indexOf(TO))}`;
}
if (import.meta.main) {
  const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
  writeFileSync('docs/audio-script.md', audioScript(read('src/i18n/gu.json'), read('src/i18n/en.json')));
  writeFileSync('docs/review-list.md', withLines(readFileSync('docs/review-list.md', 'utf8'), read('src/i18n/gu.json'), read('src/i18n/en.json')));
  console.log('Wrote docs/audio-script.md and the Gujarati lines in docs/review-list.md');
}
