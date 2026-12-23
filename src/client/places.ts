// The maps: a cloud lies on places this child has not reached, and the place of the next lesson shines.
import { ALL_LESSONS, stageOf, stageReached, type Child } from '../lib/path.ts';
export function paintPlaces(child: Child, step: string) {
  const reached = stageReached(child), now = ALL_LESSONS.includes(step) ? Number(stageOf(step)) : -1;
  for (const p of document.querySelectorAll<HTMLElement>('[data-place]')) {
    // The road on Home stands for all of Stages 4 to 8.
    const from = Number(p.dataset.place), to = Number(p.dataset.placeTo ?? from);
    p.classList.toggle('far', from > reached);
    p.classList.toggle('now', now >= from && now <= to);
  }
}
