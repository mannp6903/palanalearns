// The celebration at the end of a stage: it comes once for every stage on this child's own path, however the stage ended.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finishedStages, nextStep, OPTIONAL, partyFor, STAGE_0, STAGE_2, stepsFor, type Child, type Start } from '../../src/lib/path.ts';

/** Follows the path to its end, as a child does who always takes the next step, and celebrates when it is time. */
function walk(start: Start, has: readonly string[] = OPTIONAL) {
  const child: Child = { start, done: [] }, parties: [stage: number, after: string][] = []; let last = '';
  for (let i = 0; i < 400; i++) {
    const p = partyFor(child, has); if (p !== null) { parties.push([p, last]); child.party = [...(child.party ?? []), p]; continue; }
    const step = nextStep(child, has); if (step === 'love') return { child, parties }; child.done.push(last = step);
  }
  throw new Error('The path has no end');
}

test('nothing is celebrated before a stage is finished', () => {
  assert.equal(partyFor({ done: [] }), null); assert.equal(partyFor({ start: 'ga', done: ['ga', 'ma', 'made', 'kite'] }), null);
  assert.equal(partyFor({ start: 'stage-2', done: [...STAGE_2] }), null, 'the own story belongs to Stage 2 too');
});
test('a finished stage is celebrated once', () => {
  const done = [...STAGE_2, 'story'], child: Child = { start: 'stage-2', done };
  assert.equal(partyFor(child), 2); assert.equal(partyFor({ ...child, party: [2] }), null); assert.deepEqual(finishedStages(child), [2]);
});
test('a child who starts from the beginning celebrates all nine stages, and each comes right after its last step', () => {
  const { parties } = walk('ga');
  assert.deepEqual(parties.map(([n]) => n).sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(Object.fromEntries(parties), { 0: 'hand', 1: 'bara-all', 2: 'story', 3: 'talk', 4: 'experiment', 5: 'safe-fake', 6: 'game', 7: 'teach', 8: 'plan' });
});
test('a child who starts higher celebrates only the stages of its own path', () => {
  assert.deepEqual(walk('stage-3').parties.map(([n]) => n).sort(), [0, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(finishedStages({ start: 'stage-4', done: [...STAGE_2, 'story'] }), []);
});
test('lessons that the live site does not have yet never hold a celebration back, and nothing is celebrated for a stage without lessons', () => {
  const { parties } = walk('stage-4', ['school']);
  assert.deepEqual(parties.map(([n]) => n).sort(), [4, 5, 6, 7, 8]); assert.equal(Object.fromEntries(parties)[5], 'tool-4');
  assert.ok(!finishedStages({ done: [] }, []).length); assert.ok(!finishedStages({ done: [] }, ['hand']).includes(0));
  assert.deepEqual(finishedStages({ done: ['hand'] }, ['hand']), [], 'the hand alone is no stage');
});
test('several finished stages: only the highest one is celebrated', () => {
  const done = [...stepsFor('stage-2'), ...STAGE_0, 'hand']; assert.equal(partyFor({ start: 'stage-2', done }), 8);
});
