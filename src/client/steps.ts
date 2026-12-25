// Turns a step on the path into one of our own addresses.
import { finishedStages, nextStep, partyFor, type Child } from '../lib/path.ts';

const { base, lang, has } = document.documentElement.dataset;
const root = base! + (lang === 'en' ? 'en/' : '');
const PLACES: Record<string, string> = { kite: 'make/kite-game/', made: 'stage/1/#made', hand: 'stage/0/#made', story: 'make/story/', talk: 'make/talk/', school: 'school/',
  experiment: 'stage/4/#made', letter: 'make/letter/', game: 'make/game/', teach: 'make/teach/', plan: 'make/plan/', love: 'love/', party: 'party/' };
export const stepAddress = (step: string) => root + (PLACES[step] ?? `lesson/${step}/`);
const here = (has ?? '').split(' ');
/** The next step for this child, from the steps that this build of the site really has. */
export const stepFor = (child: Child) => nextStep(child, here);
/** The stage that this child has just finished and not celebrated yet. */
export const owed = (child: Child) => partyFor(child, here);
/** What counts as celebrated from now on: every finished stage, also the ones below the highest. */
export const celebrated = (child: Child) => [...new Set([...(child.party ?? []), ...finishedStages(child, here)])].sort((a, b) => a - b);
/** Where the big button leads: first the celebration, if one is owed, then the next step. */
export const nextFor = (child: Child) => (owed(child) === null ? stepFor(child) : 'party');
export const home = root;
