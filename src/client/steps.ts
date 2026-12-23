// Turns a step on the path into one of our own addresses.
import { nextStep, type Child } from '../lib/path.ts';

const { base, lang, has } = document.documentElement.dataset;
const root = base! + (lang === 'en' ? 'en/' : '');
const PLACES: Record<string, string> = { kite: 'make/kite-game/', made: 'stage/1/#made', hand: 'stage/0/#made', story: 'make/story/', talk: 'make/talk/', school: 'school/',
  experiment: 'stage/4/#made', letter: 'make/letter/', game: 'make/game/', teach: 'make/teach/', plan: 'make/plan/', love: 'love/' };
export const stepAddress = (step: string) => root + (PLACES[step] ?? `lesson/${step}/`);
/** The next step for this child, from the steps that this build of the site really has. */
export const nextFor = (child: Child) => nextStep(child, (has ?? '').split(' '));
export const home = root;
