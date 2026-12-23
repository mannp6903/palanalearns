// Stage 4: science by doing, with safe things from home. No fire, no electricity, no medicine.
import { act, ask, guess, party, speak, tell } from './make-card.ts';
import type { Card, Lesson } from './types.ts';

const tellHome = (scene = 'explaining'): Card => act('sci.all.tell', scene);
/** A question with three colours to choose from. Every guess is good. */
const colours: Card = { type: 'pick', ask: 'sci.4.3', good: 'kite.test', options: ['red', 'blue', 'yellow'].map((pic) => ({ pic, right: true })) };

export const STAGE4_LESSONS: Lesson[] = [
  { id: 'sci-1', pic: 'floats', cards: [tell('floating', 'sci.1.1'), guess('sci.1.2', ['pan sci.1.4b', 'coin sci.1.4a', 'wood sci.1.4c']), act('sci.1.3', 'floating'),
    ask('sci.1.4', ['coin sci.1.4a', '!pan sci.1.4b', '!wood sci.1.4c']), tell('sinking', 'sci.1.5'), ask('sci.1.6', ['bowlFloats sci.1.6a', '!i-star sci.1.6b'], { scene: 'spoonBowl' }), tellHome(), party('floats')] },
  { id: 'sci-2', pic: 'shadow', cards: [tell('shadowKid', 'sci.2.1'), guess('sci.2.2', ['shadowShort sci.2.2a', 'shadowLong sci.2.2b']), act('sci.2.3', 'shadowStick'),
    ask('sci.2.4', ['shadowShort sci.2.4b', '!shadowLong sci.2.4a', '!shadowEvening sci.2.4c']), tell('shadowTwo', 'sci.2.5'), tell('shadowClock', 'sci.2.6'), tellHome(), party('suraj')] },
  { id: 'sci-3', pic: 'clothes', cards: [tell('drying', 'sci.3.1'), guess('sci.3.2', ['suraj sci.3.2a', 'zaad sci.3.2b']), act('sci.3.3', 'saucers'),
    ask('sci.3.4', ['saucerDry sci.3.4a', '!saucerWet sci.3.4b']), tell('vapour', 'sci.3.5'), tell('rainComes', 'sci.3.6'), tellHome(), party('jal')] },
  { id: 'sci-4', pic: 'turmeric', cards: [tell('turmericOne', 'sci.4.1'), act('sci.4.2', 'turmericTwo'), colours, act('sci.4.4', 'turmericSpots'),
    ask('sci.4.5', ['yellow sci.4.5a', '!red sci.4.5b'], { scene: 'lemonDrop' }), tell('turmericWhy', 'sci.4.6'), tellHome(), party('turmericRed')] },
  { id: 'sci-5', pic: 'bridgeFold', cards: [tell('bridgeAsk', 'sci.5.1'), guess('sci.5.2', ['paperFlat sci.5.2a', 'paperFold sci.5.2b']), act('sci.5.3', 'bridgeOne'), act('sci.5.4', 'bridgeTwo'),
    ask('sci.5.5', ['bridgeFold sci.5.5a', '!bridgeFlat sci.5.5b']), tell('tinRoof', 'sci.5.6'), tell('oneChange', 'sci.5.7'), party('bridgeFold')] },
  { id: 'sci-6', pic: 'i-lab', cards: [tell('science', 'sci.6.1'), ask('sci.6.2', ['ask sci.6.2a', '!telling sci.6.2b']),
    ask('sci.6.3', ['i-pencil sci.6.3a', 'i-again sci.6.3b', '!i-clean sci.6.3c'], { good: 'sci.6.4' }), speak('sci.6.5', 'floating', 'loud'), act('sci.6.6', 'schoolBook'), tell('dangers', 'sci.6.7'), party('i-lab')] },
];
