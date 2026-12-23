// The child's path: the order of steps, what is next, and where the starting game puts a child.
// Two kinds of steps: lessons, and things to make or do ("made", "kite", "story", "talk", "school", "hand").

/** The first 10 letters, in school order. Saved progress from Phase 1 uses these names, so they never change. */
export const LETTERS = ['ga', 'ma', 'na', 'ja', 'va', 'ra', 'sa', 'da', 'ka', 'ba'] as const;
/** The other letters. The order is a draft until the owner confirms it. */
export const MORE_LETTERS = ['a', 'chha', 'pa', 'dda', 'ta', 'nna', 'la', 'tta', 'cha', 'kha', 'gha', 'dha', 'ha', 'ya', 'lla', 'sha', 'pha', 'bha', 'tha', 'jha', 'ttha', 'ddha', 'ssa', 'ksha', 'gna'] as const;
export const ALL_LETTERS: readonly string[] = [...LETTERS, ...MORE_LETTERS];

export const LESSONS = ['ga', 'ma', 'na', 'ja', 'words-1', 'va', 'ra', 'sa', 'da', 'words-2', 'words-3', 'ka', 'ba', 'words-4'] as const;
export const MORE_LESSONS = ['a', 'chha', 'pa', 'dda', 'ta', 'nna', 'words-5', 'la', 'tta', 'cha', 'kha', 'gha', 'dha', 'words-6', 'ha', 'ya', 'lla', 'sha', 'pha', 'bha', 'words-7', 'tha', 'jha', 'ttha', 'ddha', 'ssa', 'ksha', 'gna', 'words-8'] as const;
/** Barakhadi: the signs that change a letter (ka, kaa, ki...), and the vowels that belong to them. */
export const BARAKHADI = ['bara-aa', 'bara-i', 'bara-ii', 'bara-u', 'bara-uu', 'bara-e', 'bara-ai', 'bara-o', 'bara-au', 'bara-an', 'bara-all'] as const;
export const WORD_LESSONS = LESSONS.filter((l) => l.startsWith('words'));

export const STAGE_0 = ['me-ask', 'safe-body', 'me-again', 'safe-phone', 'safe-tease', 'safe-sad'] as const;
export const STAGE_2 = ['num-1', 'num-2', 'story-1', 'num-3', 'num-4', 'story-2', 'num-5', 'num-6', 'story-3', 'num-7', 'story-4'] as const;
export const STAGE_3 = ['en-1', 'en-2', 'en-3', 'en-4', 'en-5', 'en-6', 'en-7', 'en-8'] as const;

export interface Group { id: string; steps: readonly string[] }
/** The lessons of each stage page. Stage 1 is long, so it has three parts. */
export const STAGES: Record<string, Group[]> = {
  0: [{ id: 'me', steps: STAGE_0 }],
  1: [{ id: 'first', steps: LESSONS }, { id: 'more', steps: MORE_LESSONS }, { id: 'bara', steps: BARAKHADI }],
  2: [{ id: 'numbers', steps: STAGE_2 }],
  3: [{ id: 'english', steps: STAGE_3 }],
};
export const stageOf = (lesson: string): string => Object.keys(STAGES).find((s) => STAGES[s].some((g) => g.steps.includes(lesson))) ?? '1';
export const ALL_LESSONS: readonly string[] = Object.values(STAGES).flatMap((s) => s.flatMap((g) => [...g.steps]));

/** The places the starting game can put a child, from first to last. */
const STARTS = ['ga', 'words-1', 'stage-2', 'stage-3', 'stage-4'] as const;
export type Start = (typeof STARTS)[number];

/** The starting game stops at the first miss. Card 1 to 6, or 7 when all were right. */
export function placeFor(missedCard: number): Start {
  if (missedCard <= 2) return 'ga';
  if (missedCard === 3) return 'words-1';
  if (missedCard === 4) return 'stage-2';
  if (missedCard <= 6) return 'stage-3';
  return 'stage-4';
}

/** `top` is the highest place the child ever started from. What was open then stays open. */
export interface Child { start?: Start; top?: Start; done: string[]; easier?: boolean }

const AFTER_WORDS = [...MORE_LESSONS, ...BARAKHADI, ...STAGE_2, 'story', ...STAGE_3, 'talk'];
/** The kite game comes after three lessons, as a first taste of making something. */
const kiteThird = (steps: readonly string[]) => [...steps.slice(0, 3), 'kite', ...steps.slice(3)];
/** The steps this child follows, in order. Stage 0 is mixed in by nextStep. */
export function stepsFor(start: Start | undefined): string[] {
  if (!start || start === 'ga') return [...LESSONS, 'made', 'kite', ...AFTER_WORDS];
  if (start === 'words-1') return [...WORD_LESSONS, 'kite', ...AFTER_WORDS];
  if (start === 'stage-2') return [...kiteThird(STAGE_2), 'story', ...STAGE_3, 'talk'];
  if (start === 'stage-3') return [...kiteThird(STAGE_3), 'talk'];
  // Stage 4 comes in Phase 3. Until then: Help with school, the kite game, then two things to make.
  return ['school', 'kite', 'talk', 'story'];
}

/** "Something easier": one place lower, never all the way back at once, and nothing gets locked again. */
export function easierFor<T extends Child>(child: T): T {
  const at = (s: Start | undefined) => Math.max(0, STARTS.indexOf(s ?? 'ga'));
  return { ...child, start: STARTS[Math.max(0, at(child.start) - 1)], top: STARTS[Math.max(at(child.start), at(child.top))], easier: false };
}
/** The first lesson on this child's path. Two missed cards here mean: the starting place was too high. */
export const firstLesson = (start: Start | undefined): string | undefined => stepsFor(start).find((s) => ALL_LESSONS.includes(s));

/**
 * Steps that are not always there: safety lessons nobody approved yet are left out of the live site,
 * and Help with school needs links that open. The page tells the phone which of them exist (`has`).
 */
export const OPTIONAL: readonly string[] = [...STAGE_0, 'hand', 'school'];

const isStage0 = (step: string) => (STAGE_0 as readonly string[]).includes(step) || step === 'hand';
/** Finished lessons, games and school help since the last Stage 0 step. Looking at the poster does not count. */
export const sinceStage0 = (done: string[]): number => done.slice(done.reduce((at, s, i) => (isStage0(s) ? i : at), -1) + 1).filter((s) => s !== 'made').length;

export function nextStep(child: Child, has: readonly string[] = OPTIONAL): string {
  const open = (s: string) => !child.done.includes(s) && (!OPTIONAL.includes(s) || has.includes(s));
  const rest = stepsFor(child.start).filter(open);
  const zero = [...STAGE_0, 'hand'].find(open);
  if (zero && (!rest.length || sinceStage0(child.done) >= 3)) return zero;
  return rest[0] ?? (child.start === 'stage-4' && has.includes('school') ? 'school' : 'kite');
}

const ORDER: readonly string[] = [...LESSONS, ...MORE_LESSONS, ...BARAKHADI, ...STAGE_2, ...STAGE_3];
/** A child who starts higher may open everything below. */
const FLOOR: Record<Start, string | null> = { ga: null, 'words-1': 'words-4', 'stage-2': 'bara-all', 'stage-3': 'story-4', 'stage-4': 'en-8' };
/** Anything reached once stays open, and Stage 0 is open for everyone, always. */
export function isOpen(child: Child, lesson: string): boolean {
  if (child.done.includes(lesson) || isStage0(lesson)) return true;
  const at = (s: string | null | undefined) => (s ? ORDER.indexOf(s) : -1);
  const reach = (start: Start) => {
    const now = stepsFor(start).find((s) => ORDER.includes(s) && !child.done.includes(s));
    return Math.max(at(FLOOR[start]), now ? at(now) : ORDER.length);
  };
  return at(lesson) <= Math.max(reach(child.start ?? 'ga'), child.top ? reach(child.top) : -1);
}
/** Which place on the map the child has reached: 1 school, 2 lake, 3 bus stand. The places before it are open too. */
export const placeReached = (child: Child): number => [3, 2].find((s) => isOpen(child, STAGES[s][0].steps[0])) ?? 1;

/** 0 to 1: how high the kite flies on Home. Every finished step lifts it a little, and it never comes down. */
export const height = (child: Child): number => { const n = new Set(child.done).size; return n / (n + 8); };
