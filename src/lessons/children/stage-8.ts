// Stage 8: planning the next step after Std 10 or 12. Every way is good, and none of them is "instead of school".
import { act, ask, party, speak, tell } from './make-card.ts';
import type { Lesson } from './types.ts';

export const STAGE8_LESSONS: Lesson[] = [
  { id: 'next-1', pic: 'kampas', cards: [tell('manyRoads', 'next.1.1'), ask('next.1.2', ['i-make next.1.2a', 'teacher next.1.2b', 'i-math next.1.2c'], { good: 'next.1.3' }), tell('threeCircles', 'next.1.4'),
    speak('next.1.5', 'climb', 'lion'), act('next.1.6', 'telling'), tell('dayByDay', 'next.1.7'), party('kampas')] },
  { id: 'next-2', pic: 'signpost', cards: [tell('signposts', 'next.2.1'), tell('std11', 'next.2.2'), tell('itiShop', 'next.2.3'), tell('diplomaRoom', 'next.2.4'),
    ask('next.2.5', ['iti next.2.5a', 'diploma next.2.5b', 'i-lab next.2.5c'], { good: 'next.2.6' }), act('next.2.7', 'asking'), party('signpost')] },
  { id: 'next-3', pic: 'scholar', cards: [tell('scholarship', 'next.3.1'), act('next.3.2', 'asking'), ask('next.3.3', ['timetable next.3.3a', '!nightBook next.3.3b']), tell('closeBook', 'next.3.4'),
    tell('oldPapers', 'next.3.5'), act('next.3.6', 'weekPlan'), party('scholar')] },
  { id: 'next-4', pic: 'i-office', cards: [tell('newJobs', 'next.4.1'), ask('next.4.2', ['drone next.4.2a', '!rest next.4.2b'], { scene: 'droneField' }), tell('cvPage', 'next.4.3'),
    ask('next.4.4', ['i-star next.4.4a', '!i-mouth next.4.4b'], { scene: 'interview' }), tell('noMoneyFirst', 'next.4.6'), { type: 'speak', line: 'en.work.team', mean: 'mean.work.team', how: 'loud', scene: 'teamWork' }, act('next.4.5', 'interview'), party('friends')] },
  { id: 'next-5', pic: 'plan', cards: [tell('bigIdea', 'next.5.1'), ask('next.5.2', ['ask next.5.2a', '!i-computer next.5.2b']), tell('threeSteps', 'next.5.3'), ask('next.5.4', ['s-lens next.5.4a', '!quiet next.5.4b'], { scene: 'ninety' }),
    tell('askPhoto', 'next.5.5'), act('next.5.6', 'planPaper'), party('yaan')] },
];
