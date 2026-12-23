// The child's path: the order of steps, what is next, and where the starting game puts a child.

export const LETTERS = ['ga', 'ma', 'na', 'ja', 'va', 'ra', 'sa', 'da', 'ka', 'ba'] as const;
export const LESSONS = ['ga', 'ma', 'na', 'ja', 'words-1', 'va', 'ra', 'sa', 'da', 'words-2', 'words-3', 'ka', 'ba', 'words-4'] as const;
export const WORD_LESSONS = LESSONS.filter((l) => l.startsWith('words'));
export type Start = 'ga' | 'words-1' | 'stage-2' | 'stage-3' | 'stage-4';

/** The starting game stops at the first miss. Card 1 to 6, or 7 when all were right. */
export function placeFor(missedCard: number): Start {
  if (missedCard <= 2) return 'ga';
  if (missedCard === 3) return 'words-1';
  if (missedCard === 4) return 'stage-2';
  if (missedCard <= 6) return 'stage-3';
  return 'stage-4';
}

export interface Child { start?: Start; done: string[]; easier?: boolean }

/** The steps this child follows, in order. "made" is the poster, "kite" is the kite game. */
export function stepsFor(start: Start | undefined): string[] {
  if (!start || start === 'ga') return [...LESSONS, 'made', 'kite'];
  if (start === 'words-1') return [...WORD_LESSONS, 'kite'];
  // Later stages are not built yet, so an older child makes the kite game first, then reads words.
  return ['kite', ...WORD_LESSONS];
}
export function nextStep(child: Child): string {
  return stepsFor(child.start).find((s) => !child.done.includes(s)) ?? 'kite';
}
/** Anything reached once stays open. A child who starts higher may open everything below. */
export function isOpen(child: Child, lesson: string): boolean {
  if (child.done.includes(lesson) || (child.start && child.start !== 'ga')) return true;
  const steps = stepsFor(child.start);
  return steps.indexOf(lesson) <= steps.indexOf(steps.find((s) => !child.done.includes(s)) ?? 'kite');
}
/** 0 to 1: how high the kite flies on Home. */
export function height(child: Child): number {
  const steps = stepsFor(child.start);
  return steps.filter((s) => child.done.includes(s)).length / steps.length;
}
