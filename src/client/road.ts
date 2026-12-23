import { lastAnimal, load } from './store.ts';
import { nextFor } from './steps.ts';
import { paintPlaces } from './places.ts';
const child = load(lastAnimal());
paintPlaces(child, nextFor(child));
