// What the phone remembers. Only on this phone, one record for each animal (SPEC section 16).
// If storage is full or blocked, the site still works and just does not remember.
import type { Child } from '../lib/path.ts';
import { localDay } from '../lib/link-rules.ts';
import { ANIMALS } from './animals.ts';
import type { Spot } from '../lib/grid.ts';

/** One day: active seconds, whether the kind "enough for today" was said, and the daily plan (learn, act, show). */
export interface Day { d: string; s: number; told: boolean; learn?: boolean; act?: boolean; show?: boolean }
export interface Saved extends Child { traces: Record<string, number[][]>; kite?: Record<string, number>; day?: Day; tale?: Frame[]; talk?: string[];
  /** Phase 3 makers. Choices are written as "step.choice". */
  love?: string[]; film?: string[]; plan?: string[]; letter?: string[]; letterText?: string; game?: Game; learned?: Learned; match?: number[] }
/** The child's own game: who walks, what to reach (numbers from the lists on the page), and the trees. */
export interface Game { who: number; goal: number; blocks: Spot[] }
/** What the phone learned: the two things, and each drawing as 256 small numbers with the thing it shows. */
export interface Learned { pair: [string, string]; seen: [thing: 0 | 1, picture: string][] }
/** One picture of the child's own story: place, who, who else, thing. Numbers from the lists in src/lessons/scenes.ts, -1 is nothing. */
export type Frame = [place: number, who: number, friend: number, thing: number];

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
/** Today's record. A new day starts empty: nothing is lost and nothing is counted against the child. */
export const today = (s: Saved): Day => (s.day?.d === localDay() ? s.day : { d: localDay(), s: 0, told: false });
export const mark = (animal: string | null, part: 'learn' | 'act' | 'show') => save(animal, (s) => { s.day = { ...today(s), [part]: true }; });
export const finish = (animal: string | null, step: string) => save(animal, (s) => { if (!s.done.includes(step)) s.done.push(step); s.day = { ...today(s), learn: true }; });
export const hasRecord = (animal: string) => get(`a:${animal}`) !== null;
export function clear(animal: string) {
  memory.delete(`a:${animal}`);
  try { localStorage.removeItem(`palana:a:${animal}`); } catch { /* blocked */ }
}
/** The newest link results this phone has seen. Without internet they decide which app buttons may stay (SPEC section 12). */
export interface LinkNews { built: string; links: Record<string, [opened: string | null, good: 0 | 1]>; /** The day this phone read them. */ seen?: string }
export const lastNews = (): LinkNews | null => { try { const v = JSON.parse(get('links') ?? 'null'); return v?.links ? v : null; } catch { return null; } };
export const setNews = (n: LinkNews) => set('links', JSON.stringify({ built: n.built, links: n.links, seen: localDay() } satisfies LinkNews));
/** The 3D village: null = when the phone can do it, "off" = the child chose 2D, "slow" = it ran too slowly here. */
export const get3d = (): string | null => get('3d') || null;
export const set3d = (v: 'off' | 'slow' | null) => set('3d', v ?? '');
