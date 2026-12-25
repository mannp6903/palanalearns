// Which pictures of the lessons can become a 3D model (public/models/, drawn by scripts/models/lesson.py), and how each one stands at first.
// Only names and numbers, so the page, the tests and the 3D scene can all use them.

/** turn: how far it stands turned when it comes (degrees), so that it looks like the drawn picture. Plus: its front goes to the right. */
export interface Model { turn: number; /** Bigger or smaller than it would fill the picture. */ grow?: number; /** It flies, so nothing darkens the ground. */ flies?: true }
const ANIMAL: Model = { turn: 0 };
export const MODELS: Record<string, Model> = {
  galudiyu: { turn: -18 }, kutro: { turn: 16 }, magar: { turn: 24, grow: 1.12 }, vahan: { turn: -24 }, dado: { turn: 20 }, batak: { turn: 62 }, patang: { turn: 0, grow: 1.06, flies: true }, dhol: { turn: -22 }, bhamardo: { turn: 0 }, riksha: { turn: -28 }, yaan: { turn: 0 },
  robot: { turn: -14 }, computer: { turn: -16 }, bridge: { turn: -34 }, signpost: { turn: 0 }, bowl: { turn: 0 }, shadow: { turn: 0 },
  hathi: ANIMAL, biladi: ANIMAL, sinh: ANIMAL, mor: ANIMAL, popat: ANIMAL, kachbo: ANIMAL, vandro: ANIMAL, unt: ANIMAL,
};
/** Pictures on the big word cards ("meet" and English) that have a model with the same name. */
export const ON_CARDS: readonly string[] = ['galudiyu', 'kutro', 'magar', 'vahan', 'dado', 'batak', 'patang', 'dhol', 'bhamardo', 'riksha', 'yaan', 'hathi', 'biladi', 'sinh'];

/** A model in one of the big pictures (src/lessons/scenes.ts, 320 wide and 200 high). */
export interface SceneModel { model: string; /** The drawn piece that it takes the place of. Without it: the whole picture. */ piece?: string; /** Where it stands: left, top, width, height. */ box: readonly [number, number, number, number]; /** The child's own animal stands in it. */ own?: true }
const WHOLE = [0, 0, 320, 200] as const;
export const SCENE_MODELS: Record<string, SceneModel> = {
  sinking: { model: 'bowl', box: WHOLE },
  shadowTwo: { model: 'shadow', box: WHOLE, own: true }, shadowClock: { model: 'shadow', box: WHOLE },
  bridgeTwo: { model: 'bridge', piece: 'bridgeFold', box: [50, 26, 220, 168] },
  computerRoom: { model: 'computer', piece: 's-desk', box: [122, 34, 184, 166] },
  robotRow: { model: 'robot', piece: 'robot', box: [6, 34, 158, 158] }, robotLearns: { model: 'robot', piece: 'robot', box: [6, 34, 162, 162] },
  manyRoads: { model: 'signpost', piece: 'signpost', box: [160, 30, 152, 160] }, signposts: { model: 'signpost', piece: 'signpost', box: [22, 36, 152, 158] },
};
