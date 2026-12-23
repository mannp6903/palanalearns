import { lastAnimal, load } from './store.ts';
/** A green tick on projects this child has made before. */
export function markMade() {
  const { done } = load(lastAnimal());
  for (const p of document.querySelectorAll<HTMLElement>('[data-project]')) p.classList.toggle('made', done.includes(p.dataset.project!));
}
