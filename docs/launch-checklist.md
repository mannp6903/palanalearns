# Launch checklist for the owner

How to put palanalearns.com online for the children of Palana. **Only you do these steps.** Claude does not buy, publish or switch on anything.

Use a computer, or the browser on your phone with "Desktop site" on. The GitHub app does not show all the settings.

**What it costs:** only the web address, usually 10 to 20 dollars a year. GitHub is free for a public project like this one.

**How to see what is still missing.** On GitHub, open **Actions**, then **Links and test site**, then the newest line. Under the picture is the list **"Ready to launch?"**. It is counted new each time from your approvals. Today it says "Not yet", because nothing is approved yet.

| Part | What | How long |
|---|---|---|
| A | Get the content ready | Some weeks, a little each day |
| B | Buy the address and connect it | One evening, then up to a day of waiting |
| C | Switch the live site on | Half an hour |
| D | Try it in Palana, then tell the children | One week |
| E | After the launch | 15 minutes a month |

---

## A. Get the content ready

All the lists are in `docs/review-list.md`. Do them on the test site.

- [ ] **A1. Switch the test address on.** GitHub, your project, **Settings**, **Pages**, Source: **GitHub Actions**. Then **Actions**, **Links and test site**, **Run workflow**. When every line is green, your test address is `https://<your GitHub name>.github.io/palanalearns/`.
- [ ] **A2. Gujarati lines.** A native speaker checks every line, and you approve them on the page `check/` of the test site. **The live site cannot be built before every line is approved.**
- [ ] **A3. Links.** Approve the links you want. Watch every video to the end first. A link you do not approve simply stays away. If no link is approved, Explore and Help with school stay away too.
- [ ] **A4. The helper in Palana** opens the links that a computer cannot open, and sends you the result. **Before 27 January 2027**, or those links hide themselves.
- [ ] **A5. Safety lessons.** A teacher or health worker, and a Gujarati speaker, check the five lessons. Without them these lessons stay away, and everything else works.
- [ ] **A6. The voice.** Try cheap phones in Palana: does the phone speak Gujarati? The top of the page `check/` says so.
  - **If a phone does not speak Gujarati, record the first list before the launch.** A small child who cannot read needs the sound. Without it the phone stays silent.
  - If the phones speak, and it sounds right to you, the recordings can wait.
- [ ] **A7. Real phones.** Fill in the table "Try these on a real phone" in the review list. Most important: a child of about 5 finds and finishes the first lesson alone, and a video goes away at its end.
- [ ] **A8. Phone calls, from a phone in Palana.** Call **1098** (children), **14416** (feelings) and **1930** (online fraud). Say that you are checking the number for a children's website. Tick them on the page `check/`.
- [ ] **A9. 112: do not call it to test.** It is a real emergency line, and a test call can block somebody who needs help. Go to the **local police station** and ask: "Does 112 work from Palana, and who comes?" Then tick it.
- [ ] **A10. The weekly check.** On **Monday 28 December 2026** in the evening, look at **Actions**, **Links and test site**. Is there a line that says **Scheduled**?
  - **Yes:** the timer works.
  - **No:** press **Run workflow** once a month yourself, and tell Claude. Nothing dangerous happens: links hide themselves after 35 days.

**Go on only when "Ready to launch?" has no empty box in its first table.**

---

## B. Buy the address and connect it

- [ ] **B1. Look soon if `palanalearns.com` is still free,** at any well-known seller of web addresses. If somebody else has it, stop and tell Claude: the address is on the poster and in the WhatsApp message.
- [ ] **B2. Buy only the address.** The seller will offer more. You do not need web space, e-mail, a website builder, "SEO" or a security package. You do need:
  - **privacy protection** (your name and phone number do not show in public),
  - **automatic renewal on**. If the address runs out, a stranger can buy it, and the poster would send children there. Pay for several years if you can,
  - a page where you can change the **DNS records** (types A, CNAME and TXT).
- [ ] **B3. Lock both accounts,** GitHub and the seller, with a strong password and a second step on your phone. Whoever gets into them can change what children see.
- [ ] **B4. Tell GitHub that the address is yours.** Your picture at the top right, **Settings** (yours, not the project's), **Pages**, **Add a domain**, type `palanalearns.com`. GitHub shows a TXT record. Make this record at the seller, wait (minutes, at most a day), then press **Verify**. **Leave the record there for ever.** Now nobody else on GitHub can use your address.
- [ ] **B5. Make a small second project for the test site.** The live site takes the place of the test site, but you still need the check desk every month.
  1. GitHub, **+**, **New repository**, name `palanalearns-test`, **Public**, **Create**.
  2. **Add file**, **Create new file**. Name: `.github/workflows/test-site.yml`. Copy everything from `docs/test-copy.yml` of this project into it. **Commit changes**.
  3. **Settings**, **Pages**, Source: **GitHub Actions**.
  4. **Actions**, **Test site**, **Run workflow**. When it is green, open `https://<your GitHub name>.github.io/palanalearns-test/`. It has the TEST ribbon and the page `check/`.
- [ ] **B6. Say "test" first.** In the project `palanalearns`: **Settings**, **Secrets and variables**, **Actions**, tab **Variables**, **New repository variable**. Name `PALANA_SITE`, value `test`.
- [ ] **B7. Type the address in GitHub.** Project `palanalearns`, **Settings**, **Pages**, **Custom domain**: `palanalearns.com` (without www), **Save**. Do this before B8.
- [ ] **B8. Make these records at the seller.** First delete older A, AAAA or CNAME records for `@` and `www` (often a "parking" page), and any record with a star `*`. Then add:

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
- [ ] **B9. Wait, then switch the lock on.** On the same Pages settings, when GitHub says the DNS check is fine, tick **Enforce HTTPS**. The box can take up to a day to appear.
- [ ] **B10. Check the host.** **Actions**, **Links and test site**, **Run workflow**. Every line must be green, above all **"Does the host send exactly our files, and no cookies?"**. It opens every file of the site and looks for cookies, for anything the host added, and if http and www lead to the right place.
  - **Red?** Open it and read the lines after "THE HOST IS NOT RIGHT". "No answer" or "does not lead to" usually means that B8 or B9 needs more time. Try again later. **"The host sets a cookie": stop, and tell Claude.**
  - Now palanalearns.com shows the test site with the TEST ribbon. That is right for the moment. Do not share it yet.

---

## C. Switch the live site on

- [ ] **C1.** Look at "Ready to launch?" once more. The first table must be full.
- [ ] **C2.** Project `palanalearns`, **Settings**, **Secrets and variables**, **Actions**, **Variables**: change `PALANA_SITE` from `test` to `live`.
- [ ] **C3.** **Actions**, **Links and test site**, **Run workflow**. After about 5 minutes every line is green.
  - **"Build the site" is red?** Then a line is not approved. The run says which one. Children see nothing wrong: the site stays as it was.
- [ ] **C4.** Open `https://palanalearns.com/` on your phone. The TEST ribbon is gone, and `https://palanalearns.com/check/` shows our page for a lost address.
- [ ] **C5. See for yourself that there are no cookies.** On a computer, in Chrome: click the small sign left of the address, then **Cookies and site data**. No other website may stand there. Our own address may stand there: it is the memory of the child's progress, which stays on the phone and is not a cookie.
- [ ] **C6.** On every phone that used the test address: take the TEST kite off the screen, and use the new address.

---

## D. Try it in Palana, then tell the children

- [ ] **D1.** The helper opens `https://palanalearns.com/` in Palana with the SIM cards that people there use (Jio, Airtel, Vi, BSNL). Does it open with each one? Is the first lesson there within 10 seconds?
- [ ] **D2.** Ask the helper to tap every link on Explore and Help with school once.
- [ ] **D3.** Internet off, close the browser, open the site again. Do Home, a lesson and Help open?
- [ ] **D4.** Let about 5 children use it for a week, with their parents. Ask them: what was fun, what was hard? Write it down **without their names**.
- [ ] **D5.** Print **one** poster (Parents page, "Poster"). Can a cheap phone read the square from one metre away? Then print the others, for the school, the dairy, the bus stand and the anganwadi. **Ask the school first.**
- [ ] **D6.** Share it by WhatsApp with the button on the Parents page.
- [ ] **D7.** Tell parents what is true: it is free, it takes no names and no phone numbers, the first visit uses about 3 MB of data, and **it does not replace school**.

---

## E. After the launch

**Every month, about 15 minutes:**

1. **Actions**, **Links and test site**: is the newest line green, and not older than 8 days? If it is older, press **Run workflow**. If GitHub says that the timer was switched off, press **Enable workflow**.
2. Open that line. Under "Ready to launch?" and "These links hide themselves soon" you see what needs you.
3. In the project `palanalearns-test`: **Actions**, **Test site**, **Run workflow**. Then ask the helper to do part 1 of its page `check/`, and paste their message into a Claude session.

**Every year:** is the address paid for? Call 1098, 14416 and 1930 again from Palana, and ask at the police station about 112.

**When Claude changes the site later:** after the launch, everything on the main branch goes online by itself. So:

1. Tell Claude to work on a separate branch. (This rule is also in `CLAUDE.md`.)
2. In `palanalearns-test`: **Run workflow**, and type the name of that branch. Look at the change on your phone.
3. If it is good, ask Claude for a pull request and press **Merge** yourself.
4. New or changed Gujarati lines are drafts. Until you approve them, the children keep the last good version, and the run is red to remind you.

**If something goes wrong:**

| What | Do this |
|---|---|
| One link is bad | On GitHub, open `src/data/approvals.json`, press the pencil, and find the link's name. In its line `approvedUrl`, type one letter `x` before `https`. **Commit changes**. After about 10 minutes the link is gone for everybody who is online. (Do not delete lines by hand: one lost comma breaks the file.) |
| You see "THE HOST SETS A COOKIE" | Do "Everything must go away at once", then tell Claude |
| Everything must go away at once | **Settings**, **Pages**, the three dots next to "Your site is live", **Unpublish site**. Lessons that are saved on a phone still open there, but all outside links hide |
| The address runs out or is stolen | Write to the seller the same day. Take the posters down until it is yours again |

**Do not:**
- delete or rename the branch `claude/focused-galileo-a0tcuu`: it is the main one, and the weekly check runs only there,
- delete the variable `PALANA_SITE`: without it nothing new is published (this is on purpose, so drafts can never replace the live site by accident),
- change `PALANA_SITE` back to `test` while children use the site. They would see drafts, so GitHub refuses it and publishes nothing. The test site is in `palanalearns-test`,
- make the project private: GitHub Pages is free only for public ones,
- add a visitor counter, adverts, a chat or a "cookie banner".

---

## Why GitHub Pages

- It is free, and the weekly check, the approvals and the site are in one place. So a dead link is gone for everybody a few minutes after the check.
- It sends our files as they are. On 24 December 2026 GitHub's two public demo sites sent no cookies and no reporting headers. Our own address is not proven yet: step B10 checks it, and the same check runs again after every publishing.
- Enough room: the site may be 1 GB and is about 20 MB. GitHub asks sites to stay under about 100 GB a month. Even with all recordings that is more than 1,000 new children every month.
- **What you should know:** GitHub says that it keeps the technical address (IP address) of visitors for security. Every host can see it. Our Parents page says so openly.
- GitHub Pages may not be used for a shop. We sell nothing, so this fits.

From GitHub's own help pages, looked up on 24 December 2026 through a web search, because Claude's computer cannot open them itself: "Managing a custom domain", "Verifying your custom domain", "Securing your site with HTTPS", "GitHub Pages limits", "What is GitHub Pages" and "Unpublishing a GitHub Pages site", all at docs.github.com. Names of buttons can change. If one is not there, tell Claude what you see.
