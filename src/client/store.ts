// What the phone remembers. Only on this phone, one record for each animal (SPEC section 16).
// If storage is full or blocked, the site still works and just does not remember.
import type { Child } from '../lib/path.ts';
import { ANIMALS } from './animals.ts';

export interface Day { d: string; s: number; told: boolean }
export interface Saved extends Child { traces: Record<string, number[][]>; kite?: Record<string, number>; day?: Day }

const memory = new Map<string, string>();
function get(key: string): string | null {
  try { return localStorage.getItem(`palana:${key}`) ?? memory.get(key) ?? null; } catch { return memory.get(key) ?? null; }
}
function set(key: string, value: string) {
  memory.set(key, value);
  try { localStorage.setItem(`palana:${key}`, value); } catch { /* full or blocked */ }
}
export const lastAnimal = (): string | null => {
  const a = get('last');
  return (ANIMALS as readonly string[]).includes(a ?? '') ? a : null;
};
export const setLastAnimal = (a: string) => set('last', a);
export const savedLang = () => get('lang');
export const setLang = (l: string) => set('lang', l);

export function load(animal: string | null): Saved {
  const empty: Saved = { done: [], traces: {} };
  try {
    const v = JSON.parse(get(`a:${animal}`) ?? 'null');
    return v && Array.isArray(v.done) ? { ...empty, ...v } : empty;
  } catch { return empty; }
}
export function save(animal: string | null, change: (s: Saved) => void): Saved {
  const s = load(animal);
  change(s);
  if (animal) set(`a:${animal}`, JSON.stringify(s));
  return s;
}
export const finish = (animal: string | null, step: string) => save(animal, (s) => { if (!s.done.includes(step)) s.done.push(step); });
export const hasRecord = (animal: string) => get(`a:${animal}`) !== null;
export function clear(animal: string) {
  memory.delete(`a:${animal}`);
  try { localStorage.removeItem(`palana:a:${animal}`); } catch { /* blocked */ }
}
