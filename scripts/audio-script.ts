// Makes docs/audio-script.md from the word files, so the list to record is never out of date.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gujaratiLines, spokenLang, type WordFile } from '../src/lib/words.ts';

const USE: Record<string, string> = {
  site: 'Name of the site', ui: 'Buttons on every page', home: 'Home', animals: 'Choosing an animal', animal: 'Animal names', do: 'What to do on a card', yes: 'Praise', try: 'Kind help after a miss',
  start: 'Starting game', lesson: 'End of a lesson', letter: 'Letter sounds', word: 'Picture words and reading words', num: 'Numbers', digit: 'Figures. They are spoken as the number words', line: 'Starting game', en: 'English words and sentences', mean: 'What the English means',
  map: 'Places on the village map', plan: 'Daily plan on Home', stage0: 'Stage 0', stage1: 'Stage 1', stage2: 'Stage 2', stage3: 'Stage 3', stage4: 'Stage 4', stage5: 'Stage 5', stage6: 'Stage 6', stage7: 'Stage 7', stage8: 'Stage 8', stage: 'Stage page', me: 'Stage 0: I can ask, I can try again', safe: 'Safety lessons. Also need a teacher or health worker',
  story: 'Short stories', eng: 'Things to do with English', tale: 'My own story', talk: 'My English talk', school: 'Help with school', std: 'Help with school: the class', door: 'Door for bigger children', tip: 'What to choose on an outside website', skill: 'World-class skills',
  sci: 'Stage 4: science by doing', tool: 'Stage 5: phone and computer as tools', type: 'Stage 5: words to type', code: 'Stage 6: make games and apps', ai: 'Stage 7: AI basics', next: 'Stage 8: my way ahead',
  road: 'The road to the world (second map)', love: 'What do you love?', post: 'Letter maker', game: 'My own game', teach: 'Teach the phone', bat: 'Cricket score', film: 'A one-minute film', paper: 'Projects with paper and water', future: 'My plan',
  explore: 'Explore', warn: 'What to know before an outside website',
  made: 'I made this', day: 'End of the day', go: 'Before an outside website', sign: 'Signs on links', video: 'Videos', link: 'Names of links', make: 'Make something', kite: 'Kite game', help: 'Help page', parents: 'Parents page', keep: 'Parents page: keep it on this phone', give: 'Parents page: give it to others', poster: 'Poster page', credit: 'Thanks page', off: 'Page when there is no internet', fact: 'Parents page. Record only after a school confirms it',
};
/** Never spoken: owner's tools, names of pictures, the text inside the WhatsApp message, and the words printed on the poster. */
export const SILENT = /^(desk|test|pic|digit)\.|^site\.about$|^give\.(message|address)$|^poster\.(line|free|scan|tap|type|offline)$|^credit\.(maker|licence|address|changed|full)$/;
const EARLY = /^(letter|word|num|line|do|yes|try|start|lesson|home|animals|animal|ui)\./, NEXT = /^(map|plan|stage[0-3]?|me|safe|story|eng|mean|made|tale|talk|day|skill|school|std)\./, OLDER = /^(stage[4-8]|sci|tool|type|code|ai|next|road|love|post|game|teach|bat|film|paper|future)\./;
/** The lines to record, in four lists. What a child who cannot read needs comes first. Lists 1 to 3 are the learning path. */
export const audioList = (key: string): 1 | 2 | 3 | 4 => (EARLY.test(key) ? 1 : NEXT.test(key) ? 2 : OLDER.test(key) ? 3 : 4);
function toRecord(gu: WordFile, en: WordFile) {
  const g = gujaratiLines(gu, en).filter(([k]) => !SILENT.test(k)), of = (n: number) => g.filter(([k]) => audioList(k) === n);
  const minutes = Math.round(g.reduce((s, [, v]) => s + 1 + v.length / 11, 0) / 60);
  return { all: g, minutes, first: of(1), second: of(2), third: of(3), later: of(4) };
}
export function audioScript(gu: WordFile, en: WordFile): string {
  const row = (n: number, key: string, lang: 'gu' | 'en', text: string) => `| ${n} | \`${lang}/${key}.m4a\` | ${text} | ${USE[key.split('.')[0]] ?? ''} | ${existsSync(`public/audio/${lang}/${key}.m4a`) ? 'yes' : 'no'} |`;
  const { all: g, minutes, first, second, third, later } = toRecord(gu, en);
  const e = Object.entries(gu).filter(([k, v]) => !SILENT.test(k) && spokenLang(v) === 'en');
  let n = 0;
  const head = '| No. | File name | Line | Where it is used | Recorded |\n|---|---|---|---|---|';
  return `# Audio to record

Made automatically by \`npm run audio-script\`. Do not edit by hand.

**Approve the lines first, then record**, so nobody records twice. If a line changes later, its recording is not played any more.

How: a quiet room, one person, a warm and slow voice, phone about 20 cm from the mouth. One file for each line, saved with the exact file name below, in \`public/audio/\`.

There are ${g.length} Gujarati lines, about ${minutes} minutes of speaking in all. **Record them in this order.** The first list (${first.length} lines) is for Home and all letters, words and numbers: a child who cannot read needs it most. The second (${second.length}) is for the map, today, Stages 0, 2 and 3 and Help with school. The third (${third.length}) is for Stages 4 to 8 and their projects, for children who can already read. The fourth (${later.length}) is for parents, help, Explore, links and the kite game. Record safety lessons (names that start with "safe.") only after a teacher or health worker has approved them.

## Gujarati, first: Home, letters, words, numbers

${head}
${first.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## Gujarati, second: map, today, Stages 0, 2 and 3, Help with school

${head}
${second.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## Gujarati, third: Stages 4 to 8 and their projects

${head}
${third.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## Gujarati, fourth: parents, help, Explore, links, kite game

${head}
${later.map(([k, v]) => row(++n, k, 'gu', v)).join('\n')}

## English words and sentences inside Gujarati lessons

The phone's own English voice reads these if there is no recording.

${head}
${e.map(([k, v]) => row(++n, k, 'en', v)).join('\n')}

The English pages use the same Gujarati recordings for the letters and words, and the phone's English voice for the rest.
`;
}
/** The Gujarati lines and the size of the audio lists inside docs/review-list.md, each between its two marks. */
const [AUDIO, AUDIO_END] = ['<!-- audio: made by npm run audio-script -->', '<!-- end of audio -->'];
const [FROM, TO] = ['<!-- lines: made by npm run audio-script -->', '<!-- end of lines -->'];
export function withLines(review: string, gu: WordFile, en: WordFile): string {
  const lines = gujaratiLines(gu, en).filter(([k]) => !/^(desk|test)\./.test(k));
  const groups = [...new Set(lines.map(([k]) => k.split('.')[0]))];
  const list = groups.map((g) => `**${{ ...USE, pic: 'Names of pictures, for children who use a screen reader' }[g] ?? g}**\n\n| Gujarati | Meaning |\n|---|---|\n${lines.filter(([k]) => k.split('.')[0] === g).map(([k, v]) => `| ${v} | ${k === 'ui.switch' ? 'Gujarati (the language button on English pages)' : en[k]} |`).join('\n')}`).join('\n\n');
  const { all, minutes, first, second, third, later } = toRecord(gu, en);
  const audio = `- **First list: ${first.length} lines.** Home, all letters, words and numbers. A child who cannot read needs these most, because without a recording a phone that does not speak Gujarati stays silent.
- **Second list: ${second.length} lines.** The map, today, Stages 0, 2 and 3, and Help with school.
- **Third list: ${third.length} lines.** Stages 4 to 8 and their projects. These are for children who can already read, so record them last.
- **Fourth list: ${later.length} lines.** Parents, Help, Explore, links and signs, and the kite game.
- In all ${all.length} lines, about ${minutes} minutes of speaking. One afternoon is enough for five or six of these minutes, so plan about ${Math.ceil(minutes / 5.5)} afternoons.
- **The plan (SPEC section 15) asks for lists 1 to 3 before children use the live site.** You can decide that the first list is enough to begin (section 1, "Please decide").`;
  const put = (text: string, from: string, to: string, middle: string) => `${text.slice(0, text.indexOf(from))}${from}\n${middle}\n${text.slice(text.indexOf(to))}`;
  return put(put(review, FROM, TO, `${lines.length} lines.\n\n${list}`), AUDIO, AUDIO_END, audio);
}
if (import.meta.main) {
  const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
  writeFileSync('docs/audio-script.md', audioScript(read('src/i18n/gu.json'), read('src/i18n/en.json')));
  writeFileSync('docs/review-list.md', withLines(readFileSync('docs/review-list.md', 'utf8'), read('src/i18n/gu.json'), read('src/i18n/en.json')));
  console.log('Wrote docs/audio-script.md and the Gujarati lines in docs/review-list.md');
}
