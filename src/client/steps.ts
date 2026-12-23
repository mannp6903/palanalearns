// Turns a step on the path into one of our own addresses.
const { base, lang } = document.documentElement.dataset;
const root = base! + (lang === 'en' ? 'en/' : '');
export const stepAddress = (step: string) => root + (step === 'kite' ? 'make/kite-game/' : step === 'made' ? 'stage/1/#made' : `lesson/${step}/`);
export const home = root;
