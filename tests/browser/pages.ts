import { globSync } from 'node:fs';
/** Every page that was built, so a new page can never escape the checks. */
export const PAGES = globSync('site-for-tests/**/index.html').map((f) => f.replace(/^site-for-tests\//, '').replace(/index\.html$/, '')).sort();
export const CHILD_PAGES = PAGES.filter((p) => !/(^|\/)check\//.test(p));
/** The pages a phone saves. The page before an outside link is never saved, because the link itself needs the internet. */
export const OWN_PAGES = CHILD_PAGES.filter((p) => !/^(en\/)?go\//.test(p));
