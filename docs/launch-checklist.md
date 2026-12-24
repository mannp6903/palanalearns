# Launch checklist for the owner

How to put palanalearns.com online for the children of Palana. **Only you do these steps.** Claude does not buy, publish or switch on anything.

Use a computer, or the browser on your phone with "Desktop site" on. The GitHub app does not show all the settings.

**What it costs:** only the web address, usually 10 to 20 dollars a year. GitHub is free for a public project like this one.

**How to see what is still missing.** On GitHub, open **Actions**, then **Links and test site**, then the newest line. Under the picture is the list **"Ready to launch?"**. It is counted new each time from your approvals. Today it says "Not yet", because nothing is approved yet.

| Part | What | How long |
|---|---|---|
| A | Do these now | One evening |
| B | Get the content ready | Some weeks, a little each day |
| C | Connect the address | One evening, then up to a day of waiting |
| D | Switch the live site on | Half an hour |
| E | Try it in Palana, then tell the children | One week |
| F | After the launch | 15 minutes a month |

---

## A. Do these now

They do not wait for anything else.

- [ ] **A1. Make GitHub safe.** Your picture at the top right, **Settings**.
  - **Emails:** tick **Keep my email addresses private**. Do this before you save anything on GitHub. This project is public, and each save carries your address.
  - **Password and authentication:** switch on a second step on your phone. Whoever gets into your account can change what children see.
- [ ] **A2. Buy the address `palanalearns.com`,** at any well-known seller of web addresses. It is on the poster and in the WhatsApp message, so do not wait until somebody else has it. **If it is not free any more, stop and tell Claude.** Buy only the address. You do not need web space, e-mail, a website builder, "SEO" or a security package. You do need:
  - **privacy protection** (your name and phone number do not show in public),
  - **automatic renewal on**. If the address runs out, a stranger can buy it, and the poster would send children there. Pay for several years if you can,
  - a page where you can change the **DNS records** (types A, CNAME and TXT),
  - a strong password and a second step on your phone for this account too.
- [ ] **A3. Tell GitHub that the address is yours.** Your picture, **Settings** (yours, not the project's), **Pages**, **Add a domain**, type `palanalearns.com`. GitHub shows a TXT record. Make this record at the seller, wait (minutes, at most a day), then press **Verify**. **Leave the record there for ever.** Now nobody else on GitHub can use your address.
- [ ] **A4. Switch the test address on.** Your project, **Settings**, **Pages**, Source: **GitHub Actions**. Then **Actions**, **Links and test site**, **Run workflow**. When every line is green, your test address is `https://<your GitHub name>.github.io/palanalearns/`.
- [ ] **A5. The weekly check.** On **Monday 28 December 2026** in the evening, look at **Actions**, **Links and test site**. Is there a line that says **Scheduled**?
  - **Yes:** the timer works.
  - **No:** press **Run workflow** once a month yourself, and tell Claude. Nothing dangerous happens: links hide themselves after 35 days.

---

## B. Get the content ready

All the lists are in `docs/review-list.md`. Do them on the test site.

- [ ] **B1. Gujarati lines.** A native speaker checks every line, and you approve them on the page `check/` of the test site. **The live site cannot be built before every line is approved.**
- [ ] **B2. Links.** Approve the links you want. Watch every video to the end first. A link you do not approve simply stays away. If no link is approved, Explore and Help with school stay away too.
- [ ] **B3. The helper in Palana** opens the links that a computer cannot open, and sends you the result. **Before 27 January 2027**, or those links hide themselves.
- [ ] **B4. Safety lessons.** A teacher or health worker, and a Gujarati speaker, check the five lessons. Without them these lessons stay away, and everything else works.
- [ ] **B5. The voice.** The plan asks for recordings of everything on the learning path (lists 1 to 3 in `docs/audio-script.md`), because a small child who cannot read needs the sound, and a phone without a Gujarati voice stays silent.
  - **You can decide to begin with the first list only.** Look first at some cheap phones in Palana: the top of the page `check/` says if the phone speaks Gujarati. Tell Claude your decision, so that "Ready to launch?" counts it right.
- [ ] **B6. Real phones.** Fill in the table "Try these on a real phone" in the review list. Most important: a child of about 5 finds and finishes the first lesson alone, and a video goes away at its end.
- [ ] **B7. Phone calls, from a phone in Palana.** Call **1098** (children), **14416** (feelings) and **1930** (online fraud). Say that you are checking the number for a children's website. Tick them on the page `check/`.
- [ ] **B8. 112: do not call it to test.** It is a real emergency line, and a test call can block somebody who needs help. Go to the **local police station** and ask: "Does 112 work from Palana, and who comes?" Then tick it.

**Go on only when "Ready to launch?" has no empty box in its first table.**

---

## C. Connect the address

- [ ] **C1. Make a small second project for the test site.** The live site takes the place of the test site, but you still need the check desk every month.
  1. GitHub, **+**, **New repository**, name `palanalearns-test`, **Public**, **Create**.
  2. **Add file**, **Create new file**. Name: `.github/workflows/test-site.yml`. Copy everything from `docs/test-copy.yml` of this project into it. **Commit changes**.
  3. **Settings**, **Pages**, Source: **GitHub Actions**.
  4. **Actions**, **Test site**, **Run workflow**. When it is green, open `https://<your GitHub name>.github.io/palanalearns-test/`. It has the TEST ribbon and the page `check/`.
  5. **Send this new address to the helper in Palana.** The old test address will soon lead to the live site.
- [ ] **C2. Say "test" first.** In the project `palanalearns`: **Settings**, **Secrets and variables**, **Actions**, tab **Variables**, **New repository variable**. Name `PALANA_SITE`, value `test`.
- [ ] **C3. Type the address in GitHub.** Project `palanalearns`, **Settings**, **Pages**, **Custom domain**: `palanalearns.com` (without www), **Save**. Do this before C4.
- [ ] **C4. Make these records at the seller.** First delete older A, AAAA or CNAME records for `@` and `www` (often a "parking" page), and any record with a star `*`. **Keep the TXT record from A3.** Then add:

  | Type | Name | Value |
  |---|---|---|
  | A | @ | `185.199.108.153` |
  | A | @ | `185.199.109.153` |
  | A | @ | `185.199.110.153` |
  | A | @ | `185.199.111.153` |
  | AAAA | @ | `2606:50c0:8000::153` |
  | AAAA | @ | `2606:50c0:8001::153` |
  | AAAA | @ | `2606:50c0:8002::153` |
  | AAAA | @ | `2606:50c0:8003::153` |
  | CNAME | www | `<your GitHub name>.github.io` |

  Compare them once with GitHub's own page "Managing a custom domain for your GitHub Pages site", in case GitHub changed them.
  **If the seller offers a "proxy", "CDN", "speed" or "protection" switch, leave it off.** Such a service can add cookies or its own code to our pages.
- [ ] **C5. Wait, then switch the lock on.** On the same Pages settings, when GitHub says the DNS check is fine, tick **Enforce HTTPS**. The box can take up to a day to appear. Until then a run can be red and say "does not answer yet". That is right: it waits.
- [ ] **C6. Check the host.** **Actions**, **Links and test site**, **Run workflow**. Every line must be green, above all **"Does the host send exactly our files, and no cookies?"**. It opens every file of the site and looks for cookies, for anything the host added, and if http and www lead to the right place.
  - **Red?** Open it and read the lines after "THE HOST IS NOT RIGHT". "No answer" or "does not lead to" usually means that C4 or C5 needs more time. Try again later, always with **Run workflow**, never with "Re-run". **"THE HOST SETS A COOKIE": stop, and tell Claude.**
  - Now palanalearns.com shows the test site with the TEST ribbon. That is right for the moment. Do not share it yet.

---

## D. Switch the live site on

- [ ] **D1.** Look at "Ready to launch?" once more. The first table must be full.
- [ ] **D2.** Project `palanalearns`, **Settings**, **Secrets and variables**, **Actions**, **Variables**: change `PALANA_SITE` from `test` to `live`.
- [ ] **D3.** **Actions**, **Links and test site**, **Run workflow**. After about 5 minutes every line is green.
  - **"Build the site" is red?** Then most often a line is not approved. The run says which one. The site stays as it was.
- [ ] **D4.** Open `https://palanalearns.com/` on your phone. The TEST ribbon is gone, and `https://palanalearns.com/check/` shows our page for a lost address. (If you still see the ribbon, wait 10 minutes and open it again.)
- [ ] **D5. See for yourself that there are no cookies.** On a computer, in Chrome: click the small sign left of the address, then **Cookies and site data**. No other website may stand there. Our own address may stand there: it is the memory of the child's progress, which stays on the phone and is not a cookie.
- [ ] **D6.** On every phone that used the test address: take the TEST kite off the screen, and use the new address.

---

## E. Try it in Palana, then tell the children

- [ ] **E1.** The helper opens `https://palanalearns.com/` in Palana with the SIM cards that people there use (Jio, Airtel, Vi, BSNL). Does it open with each one? Is the first lesson there within 10 seconds?
- [ ] **E2.** Ask the helper to tap every link on Explore and Help with school once.
- [ ] **E3.** Internet off, close the browser, open the site again. Do Home, a lesson and Help open?
- [ ] **E4.** Let about 5 children use it for a week, with their parents. Ask them: what was fun, what was hard? Write it down **without their names**.
- [ ] **E5.** Print **one** poster (Parents page, "Poster"). Can a cheap phone read the square from one metre away? Then print the others, for the school, the dairy, the bus stand and the anganwadi. **Ask the school first.**
- [ ] **E6.** Share it by WhatsApp with the button on the Parents page.
- [ ] **E7.** Tell parents what is true: it is free, it takes no names and no phone numbers, the first visit uses about 3 MB of data, and **it does not replace school**.

---

## F. After the launch

**Every month, about 15 minutes:**

1. **Actions**, **Links and test site**: find the newest line that says **Scheduled**, or that you started with "Run workflow". Is it green, and not older than 8 days? **Other green lines do not count, because they did not open the links.** If it is older, press **Run workflow**. If GitHub says that the timer was switched off, press **Enable workflow**.
2. Open that line. Under "Ready to launch?" and "These links hide themselves soon" you see what needs you.
3. In the project `palanalearns-test`: **Actions**, **Test site**, **Run workflow**. Ask the helper to do part 1 of its page `check/`. Paste their message into a Claude session, ask for a **pull request**, and press **Merge** the same day. **Before you merge, the children do not get the helper's result,** and a link that did not open is still there.

**Every year:** is the address paid for? Call 1098, 14416 and 1930 again from Palana, and ask at the police station about 112.

**When Claude changes the site later:** after the launch, everything on the main branch goes online by itself. So:

1. Tell Claude to work on a separate branch. (This rule is also in `CLAUDE.md`.)
2. In `palanalearns-test`: **Run workflow**, and type the name of that branch. Look at the change on your phone.
3. If it is good, ask Claude for a pull request and press **Merge** yourself.
4. New or changed Gujarati lines are drafts. Approve them after you merge. Until then the children keep the last good version, and the run is red to remind you.

**If something goes wrong:**

| What | Do this |
|---|---|
| One link is bad | On GitHub, open `src/data/approvals.json`, press the pencil, and find the link's name. In its line `approvedUrl`, type one letter `x` before `https`. **Commit changes**. After about 10 minutes the link is gone for everybody who is online. (Do not delete lines by hand: one lost comma breaks the file.) |
| A safety lesson is bad | The same way, but type the `x` at the beginning of its `approvedVersion` (the names begin with `safe-`). The lesson goes away, and everything else stays |
| Another lesson, a word or a picture is wrong | Tell Claude. The repaired version comes after you merge it and approve its lines. If no child may see it until then, do "Everything must go away at once" |
| You see "THE HOST SETS A COOKIE" | Do "Everything must go away at once", then tell Claude |
| Everything must go away at once | 1. Change `PALANA_SITE` to `off`. **Without this the site comes back by itself at the next run.** 2. **Actions**: if a line is still busy (yellow), open it and press **Cancel workflow**. 3. **Settings**, **Pages**, the three dots next to "Your site is live", **Unpublish site**. 4. Open the address on a phone that never used it: it must be gone. Lessons that are saved on a phone still open there, but all outside links hide within 35 days |
| Put it online again | Change `PALANA_SITE` back to `live`, then **Run workflow** |
| The address runs out or is stolen | Write to the seller the same day. Take the posters down until it is yours again |

**Do not:**
- delete or rename the branch `claude/focused-galileo-a0tcuu`: it is the main one, and the weekly check runs only there,
- press "Re-run" on an old line. Always press **Run workflow**,
- delete the variable `PALANA_SITE`: without it nothing new is published (this is on purpose, so drafts can never replace the live site by accident),
- change `PALANA_SITE` back to `test` while children use the site. They would see drafts, so the run refuses it and publishes nothing. The test site is in `palanalearns-test`,
- make the project private: GitHub Pages is free only for public ones,
- add a visitor counter, adverts, a chat or a "cookie banner".

---

## Why GitHub Pages

- It is free, and the weekly check, the approvals and the site are in one place. So a dead link is gone for everybody a few minutes after the check.
- It sends our files as they are. On 24 December 2026 GitHub's two public demo sites sent no cookies and no reporting headers. Our own address is not proven yet: step C6 checks it, and the same check runs again after every publishing.
- Enough room: the site may be 1 GB and is about 20 MB. GitHub asks sites to stay under about 100 GB a month. Even with all recordings that is more than 1,000 new children every month.
- **What you should know:** GitHub says that it keeps the technical address (IP address) of visitors for security. Every host can see it. Our Parents page says so openly.
- GitHub Pages may not be used for a shop. We sell nothing, so this fits.

From GitHub's own help pages, looked up on 24 December 2026 through a web search, because Claude's computer cannot open them itself: "Managing a custom domain", "Verifying your custom domain", "Securing your site with HTTPS", "GitHub Pages limits", "What is GitHub Pages", "Setting your commit email address" and "Unpublishing a GitHub Pages site", all at docs.github.com. Names of buttons can change. If one is not there, tell Claude what you see.
