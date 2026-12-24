# 3D Village on Home: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Home becomes one living 3D picture of the village (sky, kite, places, animals), beautiful on a cheap phone and filling the screen on a computer.

**Architecture:** Python programs for Blender build the village and paint sun and shadow into it. Three.js shows the result with materials that need no light. A still picture of the same scene, taken with the same camera, stands on the page first and stays on weak phones. One file of camera numbers places buttons, still picture and 3D.

**Tech Stack:** Blender 5.3 (Python module, only on Claude's computer), Three.js 0.188 with its GLTFLoader, Astro 7.5, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-premium-3d-design.md` and `SPEC.md`

## Global Constraints
- Phone: under 25,000 polygons in view. Computer: under 150,000. No 3D file over 1 MB. Home before 3D: under 200 KB for a phone, picture included.
- 30 frames a second on a cheap Android phone. Slower: fewer dots first, then the still picture.
- Still picture only: data saver, slow line, "reduce motion", no graphics chip, less than 2 GB memory.
- CSP stays as it is: no WebAssembly, no inline code, no other website.
- No new packages. No new words in `gu.json` or `en.json`. Never touch `src/data/approvals.json`.
- No kites near roofs, roads or wires. No wires at all. No religious or political signs. No letters or words inside models.
- Every button at least 48px, 8px apart. Gujarati by default. First lesson in 2 taps.

## Review Focus
1. Going back after the camera flew to a place: the village stands as before, not zoomed in. (Task 6)
2. A swipe up that starts on the kite or the picture scrolls the page. A pull of the kite never opens the lesson when the finger lets go. (Task 5)
3. The internet breaks while the 3D files load: the still picture stays and every button works. (Task 4)
4. The phone is turned, or the window crosses from narrow to wide: buttons and picture still fit together. (Task 4)
5. A second tap during the camera flight, or a tap on another place: one page opens, the first one tapped. (Task 6)

---

### Task 1: Camera numbers
**Files:** Create `src/three/view.ts`, `tests/unit/view.test.ts`
**Produces:** `type Shape = 'tall' | 'wide'`; `type Spot = 'school'|'lake'|'home'|'bus'|'child'|'kite'`; `VIEWS: Record<Shape, {fov, eye, look, spots: Record<Spot, [x,y,z]>}>`; `project(shape, point): {x, y}` where `x` is the distance from the middle and `y` the distance from the top, both as parts of the picture's height; `WIDE_FROM = 700` (px).
- [ ] Test: `project` puts a point at the look target in the middle (`x` 0, `y` .5); for `tall`, every place lies inside `|x| < .23` and `.45 < y < .97` (fits 320px wide at 640px high); no two places closer than `.17` high or `.2` wide; for `wide`, `|x| < .55`.
- [ ] Implement with plain numbers, no Three.js, so the page can use it when it is built.
- [ ] Commit.

### Task 2: The model kit and the places in Blender
**Files:** Create `scripts/models/kit.py` (shapes, colours, bake, glTF writer), `scripts/models/places.py`, `scripts/models/figures.py`, `scripts/models/village.py`, `scripts/models/README.md`; output in `public/village/`; Test `tests/unit/models.test.ts`
**Produces:** `tall.glb`, `wide.glb` (still things, one mesh each for `ground` and `town`, plus empties named `tree.*`), `things.glb` (moving things as named nodes: `bus`, `wheel.*`, `duck`, `buffalo`, `buffalo.head`, `bird`, `cloud`, `kite`, `spool`, trees and plants to repeat), `more.glb` (computer only), `animal-<name>.glb` for the 8 names in `src/client/animals.ts`, pictures `ground-tall|wide.webp`, `town-tall|wide.webp`.
- [ ] Test (reads the glTF header itself): every file under 1 MB; `tall` + `things` + repeated trees + one animal under 25,000 polygons, the same for `wide`; with `more` under 150,000; each file only needs `KHR_mesh_quantization`; no pictures inside the glTF; all 8 animals are there.
- [ ] Build one place, look at a quick Cycles picture, repair, then the next. Then the whole scene for both shapes with the camera of `view.ts` (`village.py` reads the numbers through `node -e`).
- [ ] Bake: sun and sky into one picture for the ground and one for the town; into the points for trees and moving things.
- [ ] Commit models and programs.

### Task 3: The scene
**Files:** Rewrite `src/three/village.ts`; create `src/three/kite.ts`, `tests/unit/kite.test.ts`
**Produces:** `load(shape: Shape, rich: boolean, animal: string | null): Promise<Village>`; `Village { triangles; draw(now); resize(w, h, dots); pull(x, y) / letGo(); flyTo(place): Promise<void>; home(); poke(x, y): boolean; far(places); kiteAt(): {x, y, turn}; stop() }`; in `kite.ts` the pure `stepKite(k: Kite, dt, wind, hand | null): Kite`.
- [ ] Test `stepKite`: at rest it stays within .6 of its place; pulled, it follows the hand but never below 2.5 above the ground; let go from the far end it is back within 1.0 in 3 seconds and never leaves the picture; a long pause (`dt` of 5 seconds) does not throw it away.
- [ ] Implement: sky, wind in trees and plants (moved in the shader), water, bus, duck, buffalo, birds, clouds, string and tail.
- [ ] Commit.

### Task 4: Home stands on the scene
**Files:** Modify `src/pages/[...lang]/index.astro`, `src/components/Map.astro`, `src/styles/home.css`, `src/client/village.ts`, `src/client/home.ts`; create `scripts/stills.ts`; Test `tests/browser/village.spec.ts`
**Consumes:** `project`, `VIEWS`, `load`.
**Produces:** `still-tall.webp`, `still-wide.webp`; `[data-hero]` with class `in-3d`; attributes `data-triangles`, `data-shape`.
- [ ] Tests: the four labels stand within 12px of `project` at 320, 360, 480, 768, 1280 and 1920px; the still shows when 3D is off for every reason; a broken `things.glb` leaves the still and working buttons; a turn from 390x844 to 844x390 keeps labels right; a new child gets 3D on a strong phone and none on a weak one.
- [ ] Implement. Commit.

### Task 5: The kite can be pulled
**Files:** Modify `src/client/village.ts`, `src/styles/home.css`; Test `tests/browser/village.spec.ts`
- [ ] Tests: a tap opens the lesson; a pull sideways of 80px moves the kite and opens nothing; a swipe up over the kite scrolls; Enter on the kite opens the lesson.
- [ ] Implement with `touch-action: pan-y` and pointer events. Commit.

### Task 6: The camera flies to a place
**Files:** as Task 5
- [ ] Tests: tap on a place opens its page within 2 seconds; Back shows the village at rest; two quick taps on two places open only the first; a tap with Ctrl still opens a new tab without a flight.
- [ ] Implement: flight 0.7 s, `pageshow` puts the camera back. Commit.

### Task 7: Computer layout of Home
**Files:** Modify `src/styles/home.css`, `src/styles/global.css` (only for `.home`), `index.astro`; Test `tests/browser/home-wide.spec.ts`
- [ ] Tests at 1280x800 and 1920x1080: the scene is as wide as the window; no empty strip; the kite's button, all four places and Help are on the first screen; nothing scrolls sideways; every button 48px.
- [ ] Implement. Commit.

### Task 8: Rules, offline, documents, all checks
**Files:** Modify `scripts/build.ts` (count the phone picture in Home, 1 MB rule already covers `.glb`), `scripts/offline-list.ts` (`village/` 3D files and the wide picture belong to `use`), `scripts/screenshots.ts`, `SPEC.md` sections 6, 7, 18 and 20, `CLAUDE.md` technology limits, `docs/review-list.md`
- [ ] Unit tests for both rules. Then all of `SPEC.md` section 20, pictures looked at by eye, one review subagent, repairs, commit, push.
