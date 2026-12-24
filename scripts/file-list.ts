// Makes files.json for a finished site: every file with its fingerprint. scripts/check-host.ts compares the host with it.
import { globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { FILE_LIST, printOf, type FileList } from '../src/lib/host.ts';
export function writeFileList(folder: string, site: FileList['site']): string {
  const files = globSync(`${folder}/**/*`).filter((f) => statSync(f).isFile()).map((f) => f.slice(folder.length + 1).replaceAll('\\', '/')).filter((f) => f !== FILE_LIST).sort();
  const text = JSON.stringify({ site, version: process.env.PALANA_VERSION ?? '', files: Object.fromEntries(files.map((f) => [f, printOf(readFileSync(`${folder}/${f}`))])) } satisfies FileList);
  writeFileSync(`${folder}/${FILE_LIST}`, text);
  return printOf(text);
}
