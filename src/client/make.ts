// The Make page: what the child loves comes first.
import { lastAnimal, load } from './store.ts';
import { markMade } from './projects.ts';
const love = load(lastAnimal()).love ?? [];
const list = document.querySelector<HTMLElement>('[data-projects]')!;
const first = [...list.children].filter((p) => (p as HTMLElement).dataset.loves?.split(' ').some((l) => love.includes(l)));
list.prepend(...first);
markMade();
