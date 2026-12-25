import { lastAnimal, load } from './store.ts';
import { stepFor } from './steps.ts';
import { paintPlaces } from './places.ts';
const child = load(lastAnimal());
paintPlaces(child, stepFor(child));
