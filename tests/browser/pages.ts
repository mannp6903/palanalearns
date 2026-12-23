import { globSync } from 'node:fs';
/** Every page that was built, so a new page can never escape the checks. */
export const PAGES = globSync('site-for-tests/**/index.html').map((f) => f.replace(/^site-for-tests\//, '').replace(/index\.html$/, '')).sort();
export const CHILD_PAGES = PAGES.filter((p) => !/(^|\/)check\//.test(p));
