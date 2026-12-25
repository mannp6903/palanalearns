// The child's path: the order of steps, what is next, and where the starting game puts a child.
// Two kinds of steps: lessons, and things to make or do ("made", "kite", "story", "talk", "school", "hand",
// and from Stage 4: "experiment", "letter", "game", "teach", "plan").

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

export const STAGE_4 = ['sci-1', 'sci-2', 'sci-3', 'sci-4', 'sci-5', 'sci-6'] as const;
/** "safe-fake" (spotting a fake message) is a safety lesson, so it can be missing on the live site. */
export const STAGE_5 = ['tool-1', 'tool-2', 'tool-3', 'tool-4', 'safe-fake'] as const;
export const STAGE_6 = ['code-1', 'code-2', 'code-3', 'code-4', 'code-5', 'code-6'] as const;
export const STAGE_7 = ['ai-1', 'ai-2', 'ai-3', 'ai-4', 'ai-5'] as const;
export const STAGE_8 = ['next-1', 'next-2', 'next-3', 'next-4', 'next-5'] as const;

export interface Group { id: string; steps: readonly string[] }
/** The lessons of each stage page. Stage 1 is long, so it has three parts. */
export const STAGES: Record<string, Group[]> = {
  0: [{ id: 'me', steps: STAGE_0 }],
  1: [{ id: 'first', steps: LESSONS }, { id: 'more', steps: MORE_LESSONS }, { id: 'bara', steps: BARAKHADI }],
  2: [{ id: 'numbers', steps: STAGE_2 }],
  3: [{ id: 'english', steps: STAGE_3 }],
  4: [{ id: 'science', steps: STAGE_4 }],
  5: [{ id: 'tools', steps: STAGE_5 }],
  6: [{ id: 'code', steps: STAGE_6 }],
  7: [{ id: 'ai', steps: STAGE_7 }],
  8: [{ id: 'next', steps: STAGE_8 }],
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
export interface Child { start?: Start; top?: Start; done: string[]; easier?: boolean; /** Stages that were celebrated already. */ party?: number[] }

/** The road to the world: Stages 4 to 8, each with its "I made this". Help with school comes early, because these children have school books. */
const ROAD = ['sci-1', 'school', ...STAGE_4.slice(1), 'experiment', 'tool-1', 'tool-2', 'letter', ...STAGE_5.slice(2), ...STAGE_6, 'game', ...STAGE_7, 'teach', ...STAGE_8, 'plan'];
const AFTER_WORDS = [...MORE_LESSONS, ...BARAKHADI, ...STAGE_2, 'story', ...STAGE_3, 'talk', ...ROAD];
/** The kite game comes after three steps, as a first taste of making something. */
const kiteThird = (steps: readonly string[]) => [...steps.slice(0, 3), 'kite', ...steps.slice(3)];
/** The steps this child follows, in order. Stage 0 is mixed in by nextStep. */
export function stepsFor(start: Start | undefined): string[] {
  if (!start || start === 'ga') return [...LESSONS, 'made', 'kite', ...AFTER_WORDS];
  if (start === 'words-1') return [...WORD_LESSONS, 'kite', ...AFTER_WORDS];
  if (start === 'stage-2') return [...kiteThird(STAGE_2), 'story', ...STAGE_3, 'talk', ...ROAD];
  if (start === 'stage-3') return [...kiteThird(STAGE_3), 'talk', ...ROAD];
  return kiteThird(ROAD);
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
export const OPTIONAL: readonly string[] = [...STAGE_0, 'hand', 'school', 'safe-fake'];

const isStage0 = (step: string) => (STAGE_0 as readonly string[]).includes(step) || step === 'hand';
/** Finished lessons, games and school help since the last Stage 0 step. Looking at the poster does not count. */
export const sinceStage0 = (done: string[]): number => done.slice(done.reduce((at, s, i) => (isStage0(s) ? i : at), -1) + 1).filter((s) => s !== 'made').length;

/** When every step is done, "What do you love?" always has something more to make. */
export function nextStep(child: Child, has: readonly string[] = OPTIONAL): string {
  const open = (s: string) => !child.done.includes(s) && (!OPTIONAL.includes(s) || has.includes(s));
  const rest = stepsFor(child.start).filter(open);
  const zero = [...STAGE_0, 'hand'].find(open);
  if (zero && (!rest.length || sinceStage0(child.done) >= 3)) return zero;
  return rest[0] ?? 'love';
}

/** What a child makes at the end of each stage. It belongs to the stage, as its lessons do. */
const MADE: Record<string, string> = { 0: 'hand', 1: 'made', 2: 'story', 3: 'talk', 4: 'experiment', 5: 'letter', 6: 'game', 7: 'teach', 8: 'plan' };
/** The stages this child has finished: every lesson on its own path that this build of the site has, and what is made there. */
export function finishedStages(child: Child, has: readonly string[] = OPTIONAL): number[] {
  const path = [...STAGE_0, 'hand', ...stepsFor(child.start)].filter((s) => !OPTIONAL.includes(s) || has.includes(s));
  return Object.keys(STAGES).filter((n) => {
    const lessons = STAGES[n].flatMap((g) => g.steps), mine = path.filter((s) => lessons.includes(s) || s === MADE[n]);
    return mine.some((s) => lessons.includes(s)) && mine.every((s) => child.done.includes(s));
  }).map(Number);
}
/** The stage to celebrate now, or null. Each one once. Several at the same time: only the highest. */
export const partyFor = (child: Child, has: readonly string[] = OPTIONAL): number | null => finishedStages(child, has).filter((n) => !child.party?.includes(n)).at(-1) ?? null;

const ORDER: readonly string[] = [...LESSONS, ...MORE_LESSONS, ...BARAKHADI, ...STAGE_2, ...STAGE_3, ...STAGE_4, ...STAGE_5, ...STAGE_6, ...STAGE_7, ...STAGE_8];
/** A child who starts higher may open everything below. */
const FLOOR: Record<Start, string | null> = { ga: null, 'words-1': 'words-4', 'stage-2': 'bara-all', 'stage-3': 'story-4', 'stage-4': 'en-8' };
/** Anything reached once stays open, and Stage 0 is open for everyone, always. */
export function isOpen(child: Child, lesson: string): boolean {
  if (child.done.includes(lesson) || isStage0(lesson)) return true;
  const at = (s: string | null | undefined) => (s ? ORDER.indexOf(s) : -1);
  const reach = (start: Start) => {
    // A lesson that may be missing on the live site never holds a child back.
    const now = stepsFor(start).find((s) => ORDER.includes(s) && !OPTIONAL.includes(s) && !child.done.includes(s));
    return Math.max(at(FLOOR[start]), now ? at(now) : ORDER.length);
  };
  return at(lesson) <= Math.max(reach(child.start ?? 'ga'), child.top ? reach(child.top) : -1);
}
/** The highest stage the child has reached. The ones before it are open too. */
export const stageReached = (child: Child): number => [8, 7, 6, 5, 4, 3, 2].find((s) => isOpen(child, STAGES[s][0].steps[0])) ?? 1;

/** 0 to 1: how high the kite flies on Home. Every finished step lifts it a little, and it never comes down. */
export const height = (child: Child): number => { const n = new Set(child.done).size; return n / (n + 8); };
