// Stage 7: what AI is, how it learns, and when it is wrong. No chatbot, and nothing here sends a child to one.
import { act, ask, party, speak, tell } from './make-card.ts';
import type { Lesson } from './types.ts';

export const STAGE7_LESSONS: Lesson[] = [
  { id: 'ai-1', pic: 'robot', cards: [tell('robotLearns', 'ai.1.1'), tell('robotNotKid', 'ai.1.2'), ask('ai.1.3', ['phoneVoice ai.1.3a', '!dhol ai.1.3b', '!matlu ai.1.3c']), tell('aiHelps', 'ai.1.4'),
    ask('ai.1.5', ['friends ai.1.5a', '!robot ai.1.5b']), act('ai.1.6', 'telling'), party('robot')] },
  { id: 'ai-2', pic: 'dataCards', cards: [tell('manyDogs', 'ai.2.1'), tell('dataNames', 'ai.2.2'), ask('ai.2.3', ['manyCats ai.2.3a', '!biladi ai.2.3b', '!van ai.2.3c']), act('ai.2.4', 'leafPiles'),
    tell('leafRule', 'ai.2.5'), ask('ai.2.6', ['dataCards ai.2.6a', '!s-kidWalk ai.2.6b']), party('pan')] },
  { id: 'ai-3', pic: 'robotUnsure', cards: [tell('robotWrong', 'ai.3.1'), ask('ai.3.2', ['robotUnsure ai.3.2a', '!robot ai.3.2b'], { scene: 'blackCat' }), tell('fewCards', 'ai.3.3'),
    ask('ai.3.4', ['kan ai.3.4a', '!i-mouth ai.3.4b'], { good: 'ai.3.5' }), ask('ai.3.6', ['i-book ai.3.6a', 'teacher ai.3.6b', '!s-kidWalk ai.3.6c']), speak('ai.3.7', 'robotWrong', 'lion'), party('i-star')] },
  { id: 'ai-4', pic: 'flyingElephant', cards: [tell('madePhotos', 'ai.4.1'), ask('ai.4.2', ['ask ai.4.2a', '!phoneSend ai.4.2b'], { scene: 'elephantFlies' }), tell('threeQuestions', 'ai.4.3'),
    ask('ai.4.4', ['quiet ai.4.4a', 'telling ai.4.4b', '!phoneSend ai.4.4c']), tell('photoHurts', 'ai.4.5'), act('ai.4.6', 'watchTogether'), party('s-lens')] },
  { id: 'ai-5', pic: 'think', cards: [tell('robotFast', 'ai.5.1'), ask('ai.5.2', ['farmer ai.5.2a', '!s-phoneList ai.5.2b'], { scene: 'sickCrop' }), ask('ai.5.3', ['friends ai.5.3a', '!i-math ai.5.3b']),
    tell('writeSelf', 'ai.5.4'), ask('ai.5.5', ['khetar ai.5.5a', 'i-story ai.5.5b', 'cloud ai.5.5c'], { good: 'ai.5.6' }), act('ai.5.7', 'explaining'), party('robot')] },
];
