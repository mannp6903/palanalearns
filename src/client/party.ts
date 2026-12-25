// The celebration at the end of a stage. Which stage: the one that is owed (src/client/steps.ts), or ?stage= from the page of a stage.
// The page plays it with drawn pictures. A phone or computer that can do it easily shows the same in 3D, but only when 3D is ready at once: it never starts twice.
import { height, stageReached } from '../lib/path.ts';
import { STARS } from '../lib/stars.ts';
import { shapeFor, type MapPlace } from '../three/view.ts';
import { celebrated, owed, stepAddress, stepFor } from './steps.ts';
import { get3d, lastAnimal, load, save, set3d } from './store.ts';
import { calm, deviceMemory, keep, pace, strongEnough, test, type Pace } from './strong.ts';
import { canSay, onVoices, read, say } from './sound.ts';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const hero = $('[data-party]'), board = $('[data-board]'), animal = lastAnimal(), child = load(animal);
/** The places of the village that belong to a stage. */
const PLACES: Record<number, MapPlace> = { 0: 'home', 1: 'school', 2: 'lake', 3: 'bus' };

const asked = Number(new URLSearchParams(location.search).get('stage') || NaN), again = Number.isInteger(asked) && (child.party?.includes(asked) || (test && asked >= 0 && asked <= 8));
const due = owed(child), stage = again ? asked : due ?? (child.party?.length ? Math.max(...child.party) : null);
if (!again && due !== null) save(animal, (s) => { s.party = celebrated(s); });

for (const e of document.querySelectorAll<HTMLElement>('[data-stage]')) e.hidden = Number(e.dataset.stage) !== stage;
$<HTMLAnchorElement>('[data-on]').href = stepAddress(stepFor(child));
$('[data-kite]').style.setProperty('--up', String(height(child)));

// It speaks by itself when the phone lets it (after a tap on the page before).
const words = [...read(board, 'auto'), ...(stage === null ? [] : read(board.querySelector(`[data-stage="${stage}"]`)!, 'name')), ...read(board, 'after')];
board.querySelector<HTMLElement>('[data-say]')!.dataset.say = JSON.stringify(words);
let spoken = false;
onVoices(() => { if (spoken || !canSay(words)) return; spoken = true; void say(words); });

/** The drawn celebration (party.css). */
const drawn = () => hero.classList.add('go');
/** 3D must be ready this soon (ms). Later the drawn one is already playing, and nothing starts again. */
const SOON = 2600;
async function in3d(): Promise<boolean> {
  if (get3d() || !(await strongEnough())) return false;
  let late = false; const shape = shapeFor(innerWidth), el = $<HTMLCanvasElement>('[data-village]');
  const reached = stageReached(child), opens = PLACES[(stage ?? -1) + 1];
  const build = import('../three/village.ts').then(({ load: make }) => make(el, {
    shape, rich: shape === 'wide' && matchMedia('(hover: hover) and (pointer: fine)').matches && (deviceMemory ?? 8) >= 4, animal, up: height(child), from: hero.dataset.file!,
    party: { from: stage === null ? null : PLACES[stage] ?? null, opens: stage !== null && stage < 3 && stage > 0 && opens ? opens : null, star: STARS[stage ?? '']?.model ?? null, models: hero.dataset.models! },
  }));
  const village = await Promise.race([build, ...(keep ? [] : [new Promise<null>((ok) => { setTimeout(ok, SOON, null); })])]).catch((e: Error) => { if (e.name === 'No3D') set3d('slow'); return null; });
  if (!village) { late = true; void build.then((v) => { if (late) v.stop(); }, () => {}); return false; }

  let dots = Math.min(devicePixelRatio, shape === 'tall' ? 1.5 : 2), watching: Pace | undefined;
  const size = () => village.resize(hero.clientWidth, hero.clientHeight, dots);
  /** Back to the still picture, with everything in its last place. The celebration does not start again. */
  const stop = () => { watching?.stop(); village.stop(); hero.classList.remove('in-3d'); hero.classList.add('rest'); el.hidden = true; removeEventListener('resize', turned); };
  const turned = () => { if (shapeFor(innerWidth) !== shape) stop(); else size(); };
  village.far((Object.entries(PLACES) as unknown as [string, MapPlace][]).filter(([n]) => Number(n) > reached).map(([, p]) => p));
  el.hidden = false; size(); village.draw(performance.now()); hero.classList.add('in-3d'); if (test) hero.dataset.triangles = String(village.triangles);
  watching = pace(hero, { draw: (now) => { village.draw(now); if (test) hero.dataset.triangles = String(village.triangles); }, fewer: () => { if (dots === 1) return false; dots = 1; size(); return true; }, slow: () => { set3d('slow'); stop(); } });
  addEventListener('resize', turned); el.addEventListener('webglcontextlost', stop); calm.addEventListener('change', () => { if (calm.matches) stop(); });
  return true;
}
void in3d().then((done) => { if (!done) drawn(); }, drawn);
