// Every lesson, by id. Pages ask here, so they do not need to know which stage a lesson is in.
import { ALL_LESSONS, STAGES } from '../../lib/path.ts';
import { stage1 } from './stage-1.ts';
import { STAGE0_LESSONS } from './stage-0.ts';
import { STAGE2_LESSONS } from './stage-2.ts';
import { STAGE3_LESSONS } from './stage-3.ts';
import { STAGE4_LESSONS } from './stage-4.ts';
import { STAGE5_LESSONS } from './stage-5.ts';
import { STAGE6_LESSONS } from './stage-6.ts';
import { STAGE7_LESSONS } from './stage-7.ts';
import { STAGE8_LESSONS } from './stage-8.ts';
import type { Card, Lesson } from './types.ts';

const own = new Map([...STAGE0_LESSONS, ...STAGE2_LESSONS, ...STAGE3_LESSONS, ...STAGE4_LESSONS, ...STAGE5_LESSONS, ...STAGE6_LESSONS, ...STAGE7_LESSONS, ...STAGE8_LESSONS].map((l) => [l.id, l]));
const inStage1 = new Set(STAGES[1].flatMap((g) => [...g.steps]));
export function lesson(id: string): Lesson {
  const l = own.get(id) ?? (inStage1.has(id) ? stage1(id) : undefined);
  if (!l) throw new Error(`No lesson called ${id}`);
  return l;
}
export const LESSON_LIST: Lesson[] = ALL_LESSONS.map(lesson);
export const SAFETY_LESSONS: Lesson[] = LESSON_LIST.filter((l) => l.safety);

/** The word keys and the pictures a card uses. For safety approval, and for tests. */
export const cardKeys = (c: Card): string[] => {
  switch (c.type) {
    case 'tell': return [c.line, ...(c.mean ? [c.mean] : [])];
    case 'pick': return [c.ask, ...(c.hear ? [c.hear] : []), ...(c.show ? [c.show] : []), ...(c.message ? [c.message] : []), ...(c.good ? [c.good] : []), ...c.options.flatMap((o) => (o.key ? [o.key] : []))];
    case 'speak': return [c.line, ...(c.mean ? [c.mean] : [])];
    case 'act': return [c.line];
    case 'type': return [c.line, ...(c.mean ? [c.mean] : [])];
    case 'safe': return c.lines;
    default: return [];
  }
};
export const cardPictures = (c: Card): { pics: string[]; scenes: string[] } => ({
  pics: 'pic' in c ? [c.pic] : c.type === 'arrows' ? [c.who, c.goal] : c.type === 'pick' ? c.options.flatMap((o) => (o.pic ? [o.pic] : [])) : [],
  scenes: 'scene' in c && c.scene ? [c.scene] : [],
});
