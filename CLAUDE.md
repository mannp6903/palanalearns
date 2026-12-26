# Palana Learns: rules for every session

A completely free learning website for the children of Palana, a village in Gujarat, India.
**Read `SPEC.md` before any work.** `docs/palana-resources.md` is the only source for links, the learning path, helplines, licences and privacy.

## How we work
- Work in phases (`SPEC.md` section 21). **Stop after each phase and wait for the owner to say "go".** Do not start the next phase early.
- Talk to the owner in simple English.
- If a link or fact is missing, ask the owner. Never add a link from memory.
- Use only links from sections A to O of the resource file. Never show anything from "Waiting list" or "Never list". Follow its "Reuse rules" and "Children's privacy" exactly.

## Hard rules
These are the owner's words. They win over everything else in this project.

- Every link shown must open. A link is shown only if (a) it opened in the last 35 days, checked automatically or by a person in Palana, and (b) the owner has approved it. Otherwise the site hides it. Never show a dead, broken or "coming soon" link.
- Only the owner fills in "approvedBy" and "approvedOn", never Claude. A preview build may show unapproved links with a "not approved yet" label.
- Never tell a child to skip or leave school.
- No accounts, forms, cookies, ads, analytics or trackers. Nothing for sale.
- No page contacts another website until the child taps something.
- Gujarati text Claude writes is a draft until a native speaker approves it. Safety lessons also need a teacher or health worker to approve them. Drafts never appear in the live build.
- Link-only items: never copy their text, pictures or files. Anything we may copy gets credit on a Credits page.
- YouTube: use youtube-nocookie.com, load only after a tap, never autoplay.
- Stages 0 to 3 use only items that need no account. Follow the ages in the file. Never send children to an AI chatbot.

## What these mean in practice
- **Never write in `src/data/approvals.json`** after it is first created empty, by any tool or script, even if asked to "just fill it in for now". Tests use pretend data in `tests/fixtures/`.
- "Could not check" is never "OK". For sites marked "Opened from India", it means a person in Palana must open them.
- The only addresses allowed outside sections A to O are `tel:` helpline numbers, the WhatsApp share action, and the youtube-nocookie.com form of an approved YouTube link.
- Never weaken, skip or delete a check to make it pass. Fix the cause.
- Never report as passed what only a person can check: speed on a real phone, how the Gujarati sounds, helplines answering, India-only links.
- Do not deploy, publish or buy anything. The owner agreed to one test web address, which the owner switches on.

## Children first
- Be kind. Praise trying. No red crosses or rankings. Never call the children poor, weak or behind. Never shame them for playing games.
- No endless scrolling, autoplay, nagging messages, lost streaks or ads.
- Never ask for name, age or phone number. No photos or names of real children. No microphone or camera on our pages.
- Every button: a picture, a short Gujarati word and a speaker button. At least 48px. Gujarati by default, English switch and Help button on every page.
- Never show glass kite thread, kite cutting, or kites on rooftops, on roads or near wires.
- Never show the sign of a political party (the owner, 26 December 2026): no lotus, no open raised hand, no broom, in no picture, word or model.

## Technology limits
- Allowed: Astro and its official add-ons, Three.js, Playwright, Lighthouse, one QR code library, and for development only `typescript`, `@types/node`, `@types/three`. **Ask before adding anything else.**
- Static site, no database. Three.js without React, only for the Home map, the models in the lessons and the celebration at the end of a stage (the owner agreed on 24 and 25 December 2026). The site must work fully without 3D.
- 2D Home under 200 KB, still picture included. 3D: 30 frames a second on a cheap Android phone, under 25,000 polygons on phones and tablets, under 150,000 on computers (the owner agreed on 24 December 2026), no 3D file over 1 MB.
- One lesson model: under 8,000 polygons and 200 KB.
- 3D models are our own, drawn with Blender (`scripts/models/README.md`). Blender is a tool on the coding machine only, never a package of this project. Photos of the real places may be looked at, but never go into this public project.
- Weak phone, data saver on or "reduce motion" on: keep the 2D version (the still picture).
- All resources in one data file, all words in one Gujarati file and one English file.
- Use the phone's built-in Gujarati font.

## Checks after every phase
Run all of `SPEC.md` section 20: build rules, link checker, Playwright at 360px, Lighthouse, screenshots, subagent review. Fix the cause of any failure, repeat until they pass, and show the owner the output.

## End of every phase
1. Say in simple English what works and what does not yet.
2. Update `docs/review-list.md`: links to approve, Gujarati lines to approve, audio to record.
3. Save the work with a git commit.
4. Give the exact short prompt to paste into a new session for the next phase.
5. Stop.

## Privacy of this project
This project is public on GitHub. Never put real names, email addresses, phone numbers of people, or photos in any file. Use initials for approvals and "the owner" or "the helper in Palana" in text.

## Status
- Phase 0 (plan): done.
- Phase 1 (first working version): done. The owner still has to switch on the test address and approve links and lines (`docs/review-list.md`).
- Phase 2 (3D village, Stages 0, 2 and 3, all letters, barakhadi, numbers, daily plan, Help with school): done. The owner still has to approve links and lines, and find a teacher or health worker for the safety lessons.
- Phase 3 (Stages 4 to 8, "What do you love?", projects, Explore): done. The owner still has to approve links, the Explore picks and lines, and find a teacher or health worker for the safety lessons (now also "Spot a fake message").
- Phase 4 (offline, home screen, WhatsApp share, poster, Thanks page, weekly link check): done. The owner still has to approve links and lines, and must own palanalearns.com before anybody prints the poster or shares the address. Not proven yet: that GitHub starts the weekly link check by itself (first run: Monday 28 December 2026).
- Phase 5 (get ready to launch): done. `docs/launch-checklist.md` has the owner's steps. Nothing is published or bought. The live site needs all Gujarati lines approved, the phone calls from Palana, and the owner's switch `PALANA_SITE`. **Claude never sets that switch** (`test`, `live`, or `off` to take the site down). After the launch, everything on the main branch goes online by itself. So from then on Claude works only on a separate branch, and the owner tries it on the test copy and merges it. The helper's monthly link result goes the same way: Claude makes a pull request when the owner asks, and the owner merges it the same day.
- All phases are done. New work starts only when the owner asks for it.
- **Premium look with real 3D** (the owner asked for it on 24 December 2026; design: `docs/superpowers/specs/2026-12-24-premium-3d-design.md`). All three parts are done: the 3D village on Home, the computer layout and smooth movement on every page, and 3D in the lessons with a celebration at the end of each stage. Still for the owner: try it on a real phone (`docs/review-list.md`, section 2) and answer the question about the kite and the elephant (section 1).
