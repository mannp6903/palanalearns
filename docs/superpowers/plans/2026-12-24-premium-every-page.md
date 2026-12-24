# Part 2: a computer layout and smooth movement on every page. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** every page uses the space of a tablet and a computer, looks like the village on Home, and changes softly into the next page.

**Architecture:** the frame (`Page.astro`, `global.css`) gives every page the sky, the field at the bottom, three widths and the type. Each page adds its own few layout lines. Movement is the browser's own (cross-document view transitions, CSS) plus one small script that gives the tapped picture a name. Pictures of the places are photographs of our 3D village.

**Tech Stack:** Astro, plain CSS, Three.js and Blender only on the coding machine for the pictures. No new package.

**Spec:** `docs/superpowers/specs/2026-12-24-premium-3d-design.md`, "Part 2".

## Global constraints
- Widths: phone up to 699px, tablet 700 to 999px, computer from 1000px. Content on a computer: at most 1160px.
- Every button at least 48px, text at least 18px, picture + word + speaker, nothing wider than the window.
- Lines of text: at most 85 letters.
- Home under 200 KB. Everything a phone saves under 3.4 MB. Lighthouse 90+/95+.
- No movement with "reduce motion". No new Gujarati lines. No outside addresses. No inline script. `src/data/approvals.json` is never touched.
- The phone tests stay as they are and stay green.

## Review focus
1. A child taps twice quickly while the page changes: the second tap must not open something on the next page by accident, and must not get lost for long.
2. Back button after a page change: the page is complete, no picture is missing or stuck, and it can be tapped again.
3. A phone turned on its side (740 x 360) and a small laptop (1280 x 600): the lesson still shows the question, the answers and Next.
4. Without internet: a stage page whose place picture was not saved still looks whole.
5. Very big letters (200% zoom, or the phone's big text): two columns fall back to one, nothing is cut off.

## Task 1: the frame: sky, field, widths, type, name of the site
Files: `src/layouts/Page.astro`, `src/styles/global.css`, new `src/styles/wide.css`, new `scripts/models/land.py`, `public/village/land-phone.webp`, `land-wide.webp`; test `tests/browser/wide.spec.ts`.
- [ ] Test (fails first): at 820x1180, 1366x768 and 1920x1080, on every page in both languages: `problemsOn` is empty, the content uses the room (computer: at least 760px, except the short pages offline and 404), no line of text over 85 letters, the site's name leads Home, the four top buttons stand where they stand on Home.
- [ ] Frame, sky, field picture, type sizes, brand. Commit.

## Task 2: every page's own layout
Files: the pages in `src/pages/[...lang]/`, `places.css`, `make.css`, `kite-game.css`.
- [ ] Test (fails first): on a computer Explore has at least 4 buttons in a row, animals 4, classes at least 4, help 3 cards side by side, maker pages show the work and the choices side by side, the poster stands beside its text, the road has its five places on one screen (1366x768) in the right order.
- [ ] Layouts. Look at every page at 360, 820, 1366, 1920. Commit.

## Task 3: lessons on tablet and computer
Files: `lesson.css`, `[id].astro`.
- [ ] Test (fails first): every card of every lesson fits with Next in sight at 740x360 (scrolls inside, Next in sight), 1024x600, 1366x650, 1920x1080, 820x1180, also after an answer; on a computer the question's picture stands left of the answers; answers are at least 120px big.
- [ ] Layout. Look. Commit.

## Task 4: the picture of the place on every stage page
Files: `scripts/stills.ts`, `src/components/PlaceTop.astro`, `stage/[n].astro`, `scripts/offline-list.ts`, `public/village/place-*.webp`.
- [ ] Test (fails first): each stage page has its picture on top, phone file under 26 KB and wide file under 110 KB, phone files are saved for offline and wide ones only after use, without the picture the top still has sky and field, the first lesson is on the first screen of a 360x640 phone.
- [ ] Pictures and component. Commit.

## Task 5: smooth movement
Files: `global.css`, `src/client/move.ts`, `page.ts`; test `tests/browser/move.spec.ts`.
- [ ] Test (fails first): a tap on a tile starts a view transition with the tapped picture named; no name is used twice on any page; Back works and the tile can be tapped again; a double tap opens one page; with reduce motion there is no transition; Home to a stage names the village and the place picture the same.
- [ ] Movement. Commit.

## Task 6: checks, one review, documents, report
- [ ] All of SPEC section 20, screenshots at all sizes looked at, one review subagent, one fix pass, SPEC, review list, CLAUDE.md, commit, push, GitHub green, report, stop.
