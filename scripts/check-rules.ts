// The build rules (SPEC section 20, check 1) on the files we write. scripts/build.ts runs this first and stops on any problem.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { checkAgainstSource, checkApprovalsShape, checkCodeForWords, checkCredits, checkLiveLines, checkPlaces, shownLinks, type Credit } from '../src/lib/rules.ts';
import { differentGujarati, missingWords, type WordFile } from '../src/lib/words.ts';
import type { Resource } from '../src/lib/resource-file.ts';
import { HELPLINES } from '../src/lib/helplines.ts';
import { LIVE } from '../src/lib/share.ts';
import { readApprovals } from '../src/lib/approvals.ts';
import { audioScript, withLines } from './audio-script.ts';

const json = <T>(f: string): T => JSON.parse(readFileSync(f, 'utf8')) as T;
export const RESOURCE_FILE = 'docs/palana-resources.md';
export const helplineNumbers = (md: string) => new Set([...md.slice(md.search(/^## .*[Hh]elplines?/m)).matchAll(/^\| (\d{3,5}) \|/gm)].map((m) => m[1]));

export function sourceProblems(mode: 'test' | 'live', today: string, approvalsFile: string, statusFile = 'src/data/link-status.json'): string[] {
  const md = readFileSync(RESOURCE_FILE, 'utf8');
  const gu = json<WordFile>('src/i18n/gu.json'), en = json<WordFile>('src/i18n/en.json');
  const list = json<Resource[]>('src/data/resources.json');
  const approvals = readApprovals(approvalsFile);
  const code = globSync('{src,scripts}/**/*.{ts,astro,css,svg}').map((name) => ({ name, text: readFileSync(name, 'utf8') }));
  const problems = [
    ...checkAgainstSource(list, md), ...checkPlaces(list), ...missingWords(gu, en), ...differentGujarati(gu, en), ...checkApprovalsShape(approvals, today), ...checkCodeForWords(code),
    ...HELPLINES.filter((h) => !helplineNumbers(md).has(h.number)).map((h) => `Helpline ${h.number} is not in the resource file`),
    ...['1098', '112', '14416'].filter((n) => !HELPLINES.some((h) => h.child && h.number === n)).map((n) => `The Help page must show ${n}`),
    ...checkCredits(json<Credit[]>('src/data/credits.json'), gu, existsSync),
    ...[gu, en].filter((w) => `https://${w['give.address']}/` !== LIVE).map((w) => `The poster must show the live address, not ${w['give.address']}`),
  ];
  for (const r of list) for (const k of [r.nameKey, ...r.warningKeys]) if (k && !gu[k]) problems.push(`Words missing for ${r.id}: ${k}`);
  if (!existsSync('docs/audio-script.md') || readFileSync('docs/audio-script.md', 'utf8') !== audioScript(gu, en)) problems.push('docs/audio-script.md is out of date. Run: npm run audio-script');
  const review = readFileSync('docs/review-list.md', 'utf8');
  if (review !== withLines(review, gu, en)) problems.push('The Gujarati lines in docs/review-list.md are out of date. Run: npm run audio-script');
  if (mode === 'live') problems.push(...checkLiveLines(gu, en, shownLinks(list, json(statusFile), approvals, today, 'live', { gu, en }), approvals));
  return problems;
}
if (import.meta.main) {
  const mode = process.argv[2] === 'live' ? 'live' : 'test';
  const problems = sourceProblems(mode, new Date().toISOString().slice(0, 10), 'src/data/approvals.json');
  console.log(problems.length ? `STOP: ${problems.length} problems\n- ${problems.join('\n- ')}` : `Build rules (${mode}): all passed`);
  process.exit(problems.length ? 1 : 0);
}
