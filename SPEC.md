# Palana Learns (પલાણા શીખે): SPEC

Approved plan of 23 December 2026. The hard rules are in `CLAUDE.md` and win over this file if the two ever disagree.
`docs/palana-resources.md` ("the resource file") is the only source for links, the learning path, helplines, licences and privacy.
"The owner" is the person who asked for this site. All Gujarati in this file is a **draft** until a native speaker approves it.

---

## 1. Goal

A completely free learning website, palanalearns.com, for the children of Palana, a village in Gujarat, India. They already have smartphones and data but spend the time on video games and Instagram. The site must be so easy and so much fun that they choose it for part of that time, and grow from it.

It does not replace school. It helps children do better at school and learn what school may not teach: speaking English, confidence, right and wrong, science by doing, making games and apps, and AI. The aim is that a child from Palana can stand next to an international school student.

**Finished means:**
1. A child who cannot read taps one picture and is learning in Gujarati within 10 seconds.
2. A teenager can go from English basics to building a game and training a small AI.
3. Every link on the site opens.

**Not goals:** replacing school; accounts or teacher dashboards; ranking children; hosting other people's content; sections for youth, women, farmers or older people (leave room, do not build).

**It has failed if** a child is shamed, is sent somewhere unsafe, meets a dead link, is told or nudged to skip school, or gets hooked by tricks instead of learning.

## 2. Who it is for

- Children from about 4 to 17. Many have very low confidence and almost no English.
- Phones: cheap Android, 3 to 4 GB memory, Chrome. Small children use a parent's phone.
- Parents and helpers, who may not read well, so their page has audio too.

## 3. Decisions made by the owner

| Topic | Decision |
|---|---|
| Theme | A bright path from Palana to the world, with a kite |
| Map places in Palana | School, lake (તળાવ) and big tree, fields and milk dairy, bus stand or station |
| First 10 letters | School order: ગ મ ન જ, વ ર સ દ, ક બ |
| Gujarati | The owner or family checks every line and records it |
| Link helper | One adult in Palana opens the India-only links every month |
| Trying it on a phone | Free test web address, marked TEST, hidden from Google |
| Extra packages | `typescript`, `@types/node`, `@types/three` allowed, for development only |
| Links outside A to O | Only `tel:` numbers and the WhatsApp share button |
| First "Make something" project | "Make your own kite game" |
| Approvals | Own file, `src/data/approvals.json`, edited only by the owner |
| Teacher or health worker | Not found yet. Safety lessons stay off the live site until one approves them |

## 4. How we win time, honestly

1. **Fun in 10 seconds.** No sign-up, no long text. One tap and something moves, speaks or plays.
2. **Short lessons**, 1 to 3 minutes, as big swipe cards with sound, picture and one thing to do.
3. **Like a game:** a map with levels, a kite that rises with each step, new places to unlock, small surprises.
4. **From player to maker.** Ask "What do you love?" with pictures and use the answer to choose projects (section 9).
5. **Every stage ends with "I made this":** something real to show family or friends.
6. **None of the bad tricks:** no endless scrolling, no autoplay, no nagging messages, no lost streaks, no ads. After about 15 to 20 minutes: "Well done for today. Go and show someone what you learned."
7. **Never shame children for playing games.**

## 5. Design rules

1. Home shows one big button: the child's next step. Under it, only three more: "Help with school", "Make something", "Explore". A button appears only once its page is real (Make in Phase 1, Help with school in Phase 2, Explore in Phase 3). Never "coming soon".
2. Every button has a picture, a short Gujarati word and a speaker button that reads it aloud. A child who cannot read can use the learning path alone.
3. A new child plays a short picture game that finds the right starting stage. Never ask for name, age or phone number.
4. Each child picks an animal, so brothers and sisters can share a phone. Progress is saved only on that phone.
5. "Help with school": choose Std 1 to 12, then see that class's textbooks, Vande Gujarat channel, Khan Academy in Gujarati and science simulations.
6. Teach by doing, speaking and asking questions, not only memorising. Show "World-class skills" for each stage.
7. Be kind. Praise trying. No red crosses or rankings. Never call the children poor, weak or behind.
8. Simple SVG art for 2D, our own soft low-poly models for 3D (the village on Home, the models in the lessons, the celebration, and their pictures on the stage pages). No photos or names of real children.
9. Gujarati by default, with an English switch on every page.
10. Outside links show small picture signs: uses data, works offline, ask an adult (needs an account). Tell the child how to come back.
11. A Help button on every page, with tap-to-call for 1098, 112 and 14416.
12. A page for parents and helpers, with audio.
13. Easy to reach: WhatsApp share button, add to home screen, printable A4 QR poster.

### Exceptions to rule 2, and why
Six speakers side by side do not fit on a 360px phone, so:
- **The top row** has four places: Home (with the child's animal on it; on Home itself, the animal), **Listen**, language, Help. **Listen** reads the top buttons and the page's arrow buttons aloud, one by one, and lights each one up.
- **Answer pictures** have no written word, because the word would give the answer away. The question has a speaker.
- **Lesson circles** show only the letter or picture of the lesson. A tap opens the lesson, and the lesson speaks.
- **Things to count** (each one speaks its number when tapped), the **class numbers** 1 to 12 in Help with school (a child knows this number from school), and the **small pictures in the story maker** (the question above them has a speaker) also stand alone.
- **Playlist numbers** are only a number, with one speaker for the question above them.
- **The kite on Home** is itself the one big button, with its speaker beside it.

**New in Phase 3. The owner still has to agree to these** (`docs/review-list.md`, section 1):
- **Choices with a picture and a word** (What do you love?, who and what in My own game, the two things in Teach the phone) say their word aloud when tapped, so they have no extra speaker. The question has one. A tap only chooses, and can be undone.
- **Arrows in the puzzles** and the **runs of a ball** (0 to 6) in Cricket score are a sign or a number alone. Each one says its word or number when tapped.
- **The squares of the field** in My own game are places for a tree. The line above them has a speaker, and a new tree says its word.
- **The three numbers to choose from** in Cricket score stand alone, like answer pictures. The question has a speaker.

## 6. Look

**Idea:** the sky over Palana on a kite day. Big open sky, one bright kite, a thin string that is also the path. The kite is the only thing that shouts. Everything else stays calm so a small child knows where to tap.

| Colour | Code | Use |
|---|---|---|
| Sky | `#DDF1FB` | Page background |
| Ink | `#14274A` | All text (12.7:1 on Sky) |
| Kite pink | `#C4125F` | The one main button, white text (5.8:1) |
| Marigold | `#FFB81C` | Rewards, highlights, always with Ink text (8.5:1). Never as text or as the only sign on Sky |
| Field green | `#1E7B45` | "Done", fields, white text (5.3:1) |
| Lake blue | `#0B6E82` | Speaker buttons, links, white text (5.9:1) |
| White | `#FFFFFF` | Cards |

- **Text:** the phone's own font: `"Noto Sans Gujarati", system-ui, sans-serif`. No font downloads. Smallest text 18px, lesson letters at least 160px.
- **Buttons:** at least 48px, target 64px, at least 8px apart. The main button is at least 120px tall.
- **Meaning never depends on colour alone.** Every state also has a picture.
- **Movement:** small and useful (kite rises, card slides). One page melts into the next in a quarter of a second: the top buttons stay, the tapped picture flies to its place, and the village on Home becomes the picture on top of the stage page. The browser does this itself (`src/client/move.ts` only names the tapped picture). An older browser just opens the page. With "reduce motion" on, things appear without moving.
- **Three sizes:** phone up to 699px, tablet 700 to 999px, computer from 1000px. On a phone everything stands under each other. On a computer the content is up to 1160px wide, headings are big, four or more buttons stand in a row, and a page with two parts has them side by side: what the child makes and what it can choose, the game and its rules, a lesson's picture and its answers. A line of text never has more than about 80 letters.
- **Every page stands in Palana:** the sky of Home on top, our own trees and fields at the bottom (`public/village/land-*.webp`), the Parents link on the grass. In a lesson only a plain green hill, so nothing draws the eye away from the card.
- **A stage page opens with its place:** Stages 0 to 3 with a photograph of our own 3D village (home, school, lake, bus stand), Stages 4 to 8 with a picture of their own 3D place on the road to the world (science house, computer house, workshop, robot house, the globe).
- **Kite safety:** never show glass thread (માંજો), kite cutting, or kite flying on rooftops, roads or near wires.
- **For all families:** no religious or political symbols on the map or in lessons. The owner on 26 December 2026: "I don't want to relate to any political party". So no lotus, no open raised hand and no broom anywhere, in no picture, word or model. `tests/unit/no-party.test.ts` checks the words and the old pictures; a person has to look at every new picture. Help is a question mark, the letter ક has a pigeon, and the lake has only green leaves. The kite is the site's theme and the elephant one of eight animals; smaller parties use these signs, and the owner decides about them (`docs/review-list.md`, section 1).
- **Teenagers must not feel it is a baby site.** Animals and sky for everyone, but no baby talk, and older projects look like tools.

## 7. Pages

Gujarati is at the address shown; English is the same address under `/en/`.

| Page | Address | Phase | What is on it |
|---|---|---|---|
| Home | `/` | 1 | First visit: big kite button only. Later: map with kite, one next-step button, then School / Make / Explore |
| Animal picker | `/animals/` | 1 | 8 animals. Tap one to start or continue as that child |
| Lesson | `/lesson/<id>/` | 1 | Swipe cards |
| Stage | `/stage/<n>/` | 1 (Stage 1), 2 (Stages 0, 2 and 3), 3 (Stages 4 to 8) | Our lessons, "I made this", world-class skills, and outside links last, so that nothing jumps when they appear. Stage 1 has three parts that open and close: first letters, other letters, barakhadi. The part with the next lesson is open |
| Make something | `/make/` | 1 | First "What do you love?", then every project. From Phase 3 the projects that fit what the child loves come first, and a project that was made gets a green tick |
| Story maker | `/make/story/` | 2 | "I made this" of Stage 2. See section 11 |
| Talk maker | `/make/talk/` | 2 | "I made this" of Stage 3. See section 11 |
| Kite game | `/make/kite-game/` | 1 | See section 11 |
| Letter, my own game, teach the phone, my plan | `/make/letter/`, `/make/game/`, `/make/teach/`, `/make/plan/` | 3 | "I made this" of Stages 5, 6, 7 and 8. See section 11c |
| Cricket score, one-minute film, moving pictures, tune with bowls, toy from paper | `/make/cricket/`, `/make/film/`, `/make/flip/`, `/make/tune/`, `/make/toy/` | 3 | Projects of "What do you love?". See section 11c |
| Celebration | `/party/` | Premium look, part 3 | Comes once after the last lesson of each stage. See section 18 |
| Road to the world | `/road/` | 3 | The second map: a place for each of Stages 4 to 8 |
| Going outside | `/go/<link id>/` | 1 | Signs, how to come back, one button to open |
| Help | `/help/` | 1 | 1098, 112, 14416 |
| Parents and helpers | `/parents/` | 1 | Section 14 |
| Check desk | `/check/` | 1 | **Test build only.** Section 13 |
| Daily plan | on Home | 2 | Learn one, do one, show one (about 15 minutes). "Do" is a different thing away from the phone for each day of the week. Each part gets a green tick when it is done. It starts fresh every day. Nothing is counted, and nothing is said about days that were missed |
| Help with school | `/school/`, `/school/<std>/` | 2 | Section 10 |
| What do you love? | `/love/` | 3 | 8 pictures |
| Explore | `/explore/`, `/explore/<topic>/` | 3 | 10 picture topics, at most 6 items each. See section 9b |
| Thanks (Credits) | `/credits/` | 4 | Everything we copied, with credit (section 19). The way to it is at the end of the Parents page |
| Poster for the village | `/poster/` | 4 | One A4 page with our kite, a QR code of the live address, and the address in letters. A button prints it. The way to it is on the Parents page |
| No internet right now | `/offline/` | 4 | What a child sees when a page needs the internet and there is none: one kind line, a button Home, and "try again" |

**On every page:** language switch, Help button, current animal, Home button. The bottom of the page links to Parents.

### First visit
0. The whole picture is Palana in the sun, with the big kite over the field. A child can pull the kite with a finger. The kite is the only button, so nobody has to choose.
1. Tap 1: the big kite. Animals appear and the site says "Choose your friend".
2. Tap 2: an animal. **Lesson 1 opens and its first cards are the starting game.** The first card speaks by itself, because the child has just tapped.
3. The path begins at the right place. No extra page in between.

### Next visits
Home already knows the last animal. The big button is the next step: the kite shows the letter or picture of the next lesson. Tapping the animal changes child. If the child taps the big button before Home is ready (slow phone), the animal page leads straight on to the next step.

**The village** is one picture from the top of the page to the road at its bottom: sky, kite, places. The names, speakers and the kite button stand on it. A still picture shows at once on every phone. On a strong phone or computer the same village then comes to life in 3D at exactly the same spot (section 18): trees and water move, ducks swim, the bus drives off and comes back, the kite follows the finger, and a tap on a place makes the camera fly there before the page opens. The child's animal stands in the open field and holds the string. Four places: My home (Stage 0), School (Stage 1), Lake and fields with the milk dairy (Stage 2), Bus stand (Stage 3). The place of the next lesson shines. A cloud lies on a place the child has not reached yet. A tap on it still opens the stage page, where a tap on a lesson says kindly what comes first. **The road to the world (Phase 3)** is one strip under the map. It stands for Stages 4 to 8 and opens the second map, with the lab, the computer room, the workshop, the robot lab and the world. Clouds and shining work the same there. The strip shines when the next lesson is in Stages 4 to 8.

From 700px width on, the village is a wide picture that fills the window. Under it, from 900px on, today's plan stands on the left and the other ways on the right.

Under the map: the 3D or simple village button (only on phones that can do 3D), the daily plan, Help with school, Make something, Explore. A button shows only when its page has something to show.

### Going to an outside link
1. The child taps a link picture. Our own `/go/` page opens. Nothing outside has loaded.
2. It shows signs: uses data, works offline, ask an adult, age (such as 12+), language, and with a picture and sound: "Press the Back button to come home." If the resource file gives a warning for that website, such as "there may be ads here" or "it uses the camera, only with an adult", it is a line of its own with a picture and a speaker.
3. The child taps "Open". It opens in the same tab, so the phone's Back button returns.
4. For YouTube items that can play inside our site, "Open" loads the player in our page instead (section 12).

### End of the day
The site counts active minutes per animal, on the phone. After 15 minutes, at the end of the current lesson (20 minutes at most, at the end of a card), it shows "Well done for today. Go and show someone what you learned." The child can still continue. It appears once a day. There are no streaks and nothing is lost by missing a day.

## 8. Learning path

A stage is reached by finishing the one before or by the starting game. A child may always open anything already unlocked, and may open Stage 0 at any time. **Stage 0 is for everyone:** from Phase 2, wherever a child starts, Home offers the first Stage 0 lesson as the next step after any three finished activities (lessons, kite game or school help), then mixes in the others until Stage 0 is done. Safety lessons that are not approved yet are skipped, and each one is offered as soon as it is approved, even to a child who finished Stage 0 before. The order is: I can ask, My body, I can try again, My phone, Teasing, When I am sad, then the helping hand on paper. Outside links in a stage are extra: the child never needs one to move on.

| Stage | Place on the map | Our own lessons | Outside links (names as in the resource file) |
|---|---|---|---|
| **0** Confidence and safety | Home in Palana | "I can ask", "I can try again", and four safety lessons: my body, my phone, teasing, when I am sad. **Safety lessons need a teacher or health worker** | The helplines (1098, 112, 14416). Be Internet Awesome (8-12, English, behind the "for bigger children" door) |
| **1** Gujarati letters | School | 10 letters (Phase 1), remaining letters, barakhadi (Phase 2) | Kakko song (Krv Creations), Kakko song (Super Child), Matra and barakhadi (Rasik Education), Gujarati textbooks Std 1 to 8, StoryWeaver Gujarati Level 1, Read Along app and website |
| **2** Fluent reading and numbers | Lake and big tree; fields and milk dairy | Numbers, counting with real things, short stories | StoryWeaver Gujarati Levels 2 to 4, Pratham Open School, Khan Academy Gujarati maths, Vande Gujarat |
| **3** English from zero | Bus stand | First words, first sentences, speaking games | Read Along in English, LearnEnglish Kids. **StoryWeaver is left out here for now:** the resource file has its Gujarati and Hindi pages but no English page, and we never add a link from memory. The owner is asked in `docs/review-list.md`. For 12+: Vijay Nakiya, Learn English with Sameer, Sameer 60-day playlist, GujLish |
| **4** Strong at school | Big school and science lab | Science by doing, with safe things from home | Both textbook pages, Vande Gujarat, G-Shala (account), DIKSHA, Khan Academy, PhET in Gujarati, State Examination Board |
| **5** Phone and computer as tools | Computer room | Typing, searching, spotting a fake message. **The fake-message lesson is a safety lesson, so it needs a teacher or health worker** | Gboard, LearnFree, Spoken Tutorial in Gujarati |
| **6** Make games and apps | Workshop | From kite game to Scratch | ScratchJr, Blockly Games, Code.org, Scratch, MIT App Inventor (account), CodeWithHarry (14+), then freeCodeCamp (14+, account) or CS50x (16+) |
| **7** AI basics | Robot lab | What AI is, when it is wrong | AI for Oceans, Teachable Machine (10+ with an adult), Machine Learning for Kids (10+ with an adult), Skill India SOAR (account), YUVA AI for All (14+, account) |
| **8** Advanced AI, exams and jobs | The world | Planning the next step | Google ML Crash Course (16+), Kaggle Learn (16+, account), Microsoft AI for Beginners (16+), fast.ai (17+), scholarships (section M), Skill India |

**Stages 0 to 3 contain no item that needs an account.** The build stops if one appears.

StoryWeaver has one Gujarati address for all levels, so its `/go/` page tells the child, with a picture, which level to tap.

| Stage | World-class skills | "I made this" |
|---|---|---|
| 0 | "I can ask for help." "I can try again." | A helping hand drawn on paper: five people I can go to |
| 1 | "I can read real words." "I can write letters from memory." | A poster of my own traced letters |
| 2 | "I can read a story aloud to someone." "I can explain how I counted." | My own four-picture story |
| 3 | "I can speak English for two minutes." | My two-minute talk, given to my family |
| 4 | "I can explain my experiment." | A science toy or experiment that works |
| 5 | "I can type in Gujarati and English." "I can spot a fake message." | A typed letter to someone in my family |
| 6 | "I can design, test and improve a game." | My own game |
| 7 | "I can train a small AI and say where it makes mistakes." | My own trained AI, shown to family |
| 8 | "I can plan my next step after Std 10 or Std 12." | My plan and a small AI project |

### Ages without asking age
- Every item keeps the age from the resource file and shows it as a sign.
- **The "for bigger children" door is used on every page that shows links.** The limits are our choice, not the youngest child a page is for:
  - An item goes behind the door if its lowest age is above **4** in Stage 0, above **6** in Stages 1 to 3, Make and Explore (so Read Along, 5+, and the Std 1 textbook stay open), and above **10** in Stages 4 to 8.
  - Everything for 12 and over is behind it.
  - Everything marked "with an adult" is behind it, whatever the age.
  - From Phase 3 there are **two doors**. The first has a cloud, like a place not reached yet on the map, and is for bigger children. The second has an adult on it and says "Call an adult first". Behind the second one is everything marked "with an adult", and everything that needs an account and can be used by children under 12.
  - **In Help with school there is no door.** The chosen Std decides: an item shows only if that Std is in its range. Items that need an account keep the adult sign.
  - The door says the age aloud, because a small child cannot read the sign. It says the lowest age behind it. From Phase 3 each link behind a door also shows and says its own age, because one door can hold links for different ages. The youngest come first.
- Items marked "with an adult" or "with parent permission" (Teachable Machine, Machine Learning for Kids, OpenAI Academy) show the adult sign, and the door says "Call an adult first".
- Items marked 18+, Teachers, Helpers or Parents never appear in the child pages. They may appear on the Parents page. This covers Claude Academy, Tata STRIVE, National Career Service, Canva for Education, CBSE handbooks, Magic Bus, UNICEF India, NCPCR (its note says "For parents and helpers"), Kolibri, Kiwix and Teaching at the Right Level.
- NIOS appears only on the Parents page, worded for someone who has **already** left school, with the exam-fee and fake-site warnings.
- Never send a child to an AI chatbot. A link that turns into one is removed.

### Starting game (Phase 1)
At most 6 cards. Each is: hear it, tap one of three pictures, or tap "Show me" (મને શીખવો).

| Card | What it checks | Draft content | First miss or "Show me" starts at |
|---|---|---|---|
| 1 | Listening | Hear મગર, tap the crocodile | Stage 1, letter ગ |
| 2 | One letter | Hear ગ, tap ગ | Stage 1, letter ગ |
| 3 | One word | Read બસ, tap the bus | Stage 1, first word card |
| 4 | One sentence | Read મગર પાણીમાં છે, tap the picture | Stage 2 |
| 5 | English word | Read "ball", tap the ball | Stage 3 |
| 6 | English sentence | Read "The duck is on the water", tap the picture | Stage 3 |
| All right | | | Stage 4 |

- It stops at the first miss and starts teaching at once, kindly. It never shows a level, a score or a wrong mark.
- It can be corrected later: if the child misses two cards in the first lesson, Home offers something easier: the place just before in this table, not the very beginning. If that is still too hard, Home offers it again. What was open stays open.
- **In Phase 1** only Stage 1 exists. A child who starts higher gets the kite game as the next step, and the Stage 1 word cards.
- **From Phase 3** a child who starts at Stage 4 gets the first science lesson, and Help with school as the second step. When everything is done, the big button leads to "What do you love?". If no school link can be shown, Help with school is left out and no button leads to it.

## 9. "What do you love?" (Phase 3)

Eight pictures: games, videos, drawing, music, cricket, animals, stories, machines. The answer (one or more) is saved on the phone and chooses **projects**. The skills stay the same. Every project is our own page and needs no other website and no account. Next to it stands one line that says which skill it brings. A link may follow for going further.

| Love | Our own project | Skill | Going further (links) |
|---|---|---|---|
| Games | Kite game, and "My own game": build a field, test it, let a friend play, make it better | Rules, logic, testing | Scratch |
| Videos | "A one-minute film": choose a topic and three lines, film it with an adult's phone, show it at home, one sentence in English too | Speaking, planning, English | |
| Drawing | "A drawing that moves": a small pile of paper, one picture on each page | Order of steps | ScratchJr |
| Music | "A tune with bowls": bowls with water, low and high sounds | Patterns, listening | Chrome Music Lab |
| Cricket | "Cricket score": count a real game, then find the average | Maths, data | |
| Animals | "Teach the phone": it learns to tell two drawn things apart | AI, observing | Teachable Machine (10+ with an adult) |
| Stories | The four-picture story from Stage 2 | Reading, writing | |
| Machines | "A paper helicopter" | Science, building | Toys from waste (Arvind Gupta) |

Films stay on the family's phone and are shown at home. The site never asks a child to upload or post one. Our page cannot open the camera: the family uses the phone's own camera app.

## 9b. Explore (Phase 3)

Ten picture topics: stories and books, science, maths, English, computers and games, AI and robots, music and art, our country, money, sign language. **At most 6 links in a topic**, and the build stops if there are more. On top of each topic stands one project of our own, so a topic is never only a list of links, and it still has something to do without internet. The doors for bigger children work here too. A topic without any link to show is not on the live site.

**The owner sees the picks before they are final:** they are listed in `docs/review-list.md`, and nothing shows on the live site without the owner's approval.

## 10. Help with school (Phase 2)

Choose a big number from 1 to 12, then see at most 6 cards. The class filters by the ages and notes in the resource file:

| Card | Shown for | Detail |
|---|---|---|
| Gujarati textbooks | Std 1 to 8, and Std 9 to 12 | Two pages. We tell the child which Std to tap |
| Vande Gujarat | All | Channel 5 for Std 1 to 5. Channels 6 to 12 match the Std |
| Khan Academy Gujarati maths | Std 1 to 4 and 6 to 10 | Std 5, 11 and 12 get Khan Academy India |
| PhET in Gujarati | Std 3 to 12 | |
| G-Shala | Std 1 to 12, always the last card | "Ask an adult" sign: needs a mobile number and student ID |
| Exams and scholarships (one card that opens) | Std 5 and up | Inside: only the items whose Std in section M matches, such as State Examination Board for Std 5 to 8, and GSEB (board exam papers) for Std 10 and 12. "Ask an adult" sign where an account is needed |

## 11. Phase 1 content

### First 10 letters (drafts)

| Letter | Picture word | Meaning | Letter | Picture word | Meaning |
|---|---|---|---|---|---|
| ગ | ગલૂડિયું | puppy | ર | રમકડાં | toys |
| મ | મગર | crocodile | સ | સસલું | rabbit |
| ન | નળ | water tap | દ | દડો | ball |
| જ | જમરૂખ | guava | ક | કબૂતર | pigeon |
| વ | વહાણ | ship | બ | બતક | duck |

**Words they can now read** (word cards after each group): મગ; then વન, રમ, નવ, દસ, મગર, નગર, ગરમ, સરસ; then બસ.

### One letter lesson: 6 to 8 cards, about 2 minutes
1. **Meet:** the picture moves and speaks. Tap it.
2. **See:** the letter grows out of the picture. Hear its sound.
3. **Trace:** paint inside the big letter with a finger. The shape comes from the phone's own Gujarati font, so it is always correct. It passes at about 70% covered and never fails. After three tries it says "good try" and moves on.
4. **Find:** tap the letter among three. A miss gently shows the right one and asks again.
5. **Hear and choose:** which picture starts with this sound?
6. **Say it:** "Now you say it, loudly!" The child taps when done. **No microphone.**
7. **Word** (from letter 3 on): read a word made of known letters. Extra words for this: જગ (jug) and રસ (juice).
8. **Surprise:** something small happens and the kite rises.

**Word lessons** (6 or 7 cards: one after letter 4, two after letter 8, one after letter 10) mix reading a word with **writing a letter from memory**: the child writes, taps "Show", and compares. Nobody marks it. This is what makes the skill "I can write letters from memory" true.

**Swipe, or tap a big arrow.** Both always work. Start dots and direction arrows for tracing are left out until the owner approves the writing direction.

**"I made this":** the child's 10 traced letters become a poster picture, made on the phone and saved only there.

### Kite game: "Make your own kite game" (for older children)
1. **Play** a ready game for 20 seconds: hold to rise, let go to fall, fly through clouds, collect stars.
2. **Change one rule:** wind, speed, gravity, number of clouds, kite shape and colour. Each is a big slider with a picture.
3. **Predict:** "What will happen if the wind is stronger?" Then test it.
4. **Make it yours:** choose rules, a goal and a kite. Pick a title from ready words, so no typing.
5. **Show:** give the phone to someone at home. Watch them play. Change one thing to make it better.

It teaches rules, testing and improving. No scores against others, no lives, no cutting other kites. Settings stay on the phone.

## 11b. Phase 2 content (all drafts)

**Remaining letters (25), in this order:** અ છ પ ડ ત ણ, લ ટ ચ ખ ઘ ધ, હ ય ળ શ ફ ભ, થ ઝ ઠ ઢ ષ ક્ષ જ્ઞ. We found no official source for the order, so **the owner confirms it with a teacher**. Each lesson is like the first ten. Letters that start no easy word (ણ, ળ, ક્ષ) use a word that has the letter inside. After every six or seven letters comes a word lesson. Words use only letters and signs that were taught before, and a test checks this.

**Barakhadi (11 lessons):** one sign at a time (કા, કિ, કી, કુ, કૂ, કે, કૈ, કો, કૌ, કં), then all together. The child sees the plain letter become the new one, traces it, taps and hears it on other letters, finds it by sound, and reads a word. The vowel letter that belongs to it (આ, ઇ and so on) comes in the same lesson.

**Numbers (7 lessons)** with Gujarati figures: count to 3, 5, 7 and 10 by tapping things one by one, put together, take away, then 11 to 20. Each has something to do with real things at home, such as spoons, stones or beans. **"How did you count? Explain it to someone at home."**

**Four short stories,** five pictures each, one line on each. The child reads first, and the speaker reads afterwards. The stories use only letters and signs from Stage 1, and no joined letters (such as સ્ત), because no lesson teaches those yet. A word the child met with its picture, such as છત્રી, is fine. Then one question, then "read it aloud to someone at home".

**English from zero (8 lessons):** hello, animals, my things, colours and numbers, "This is a ...", "I like ...", "I can ...", my talk. Every English line has its meaning under it. Speaking games: say it softly like a rabbit, loudly like an elephant, like a lion. No microphone.

**Stage 0:** each lesson has a picture and one line per card, something to say aloud, and a question. When all answers are good, all are praised. Every safety lesson ends with the same three lines: "It is not your fault. Tell an adult you trust. Call 1098, it is free." The sadness lesson also has a card for 14416. Every number that a safety lesson names has its call button on the same card.

**I made this:**
- Stage 0: the helping hand is drawn on paper, never typed in, so no names reach the phone.
- Stage 1: the poster shows the first 10 letters big. When the child has written more, it shows all 35.
- Stage 2: **story maker.** Four pictures. For each: where, who, who else, what. The child tells the story aloud at home. The picture can be saved on the phone.
- Stage 3: **talk maker.** Choose three things I like, two things I can do, one thing I want to learn. The page puts them between a greeting and a thank-you. Then the child speaks while a kite climbs for two minutes. It is not a test: the child may say the lines again and again. Then "now speak in front of everyone at home".

## 11c. Phase 3 content (all drafts)

**27 lessons, 6 to 8 cards each.** All facts are simple school knowledge. A lesson has our own pictures and always something to say aloud or to do away from the phone.

| Stage | Lessons |
|---|---|
| 4 Science by doing | What floats, shadows, how water dries, turmeric that changes colour, a strong paper bridge, how a scientist works. **Only safe things from home:** no fire, no electricity, no medicine, an adult helps with turmeric, balloons and scissors, balloons stay away from small children, and the lesson says not to look at the sun and to go back into the shade |
| 5 Phone and computer | Typing in Gujarati, typing in English, searching with an adult and checking in two or three places, first steps on a computer, **spotting a fake message** (safety lesson, with 1930 and 1098) |
| 6 Make games and apps | Steps in order, repeating, if and then, finding mistakes, planning a game, three English words for Scratch |
| 7 AI basics | What AI is, how it learns, when it is wrong, real or made by AI, what people do better |
| 8 My way ahead | What I enjoy, three ways after Std 10, scholarships and studying for exams, new kinds of work and interviews, planning a small AI project |

**New kinds of cards:** *arrows* (build a small program that leads a chick, a cow or a robot over a board; a program that does not work is normal, the arrow to change shines), *type* (with the phone's own keyboard; big letters and the full stop do not matter, and Next always works, so a child without a Gujarati keyboard is not stuck) and *message* (a pretend message to judge).

**No lesson tells a child to use an AI chatbot, and no lesson tells a child to leave school.** The ways after Std 10 all say: ask your teacher.

**I made this:**
- Stage 4: a balloon rocket on a string, in four steps, with an adult, explained to someone at home. Or an experiment of the child's own.
- Stage 5: **a letter** to someone in the family. The child chooses who, taps the beginnings of lines and types the rest. It stays on the phone and is read aloud at home. The page asks for no name.
- Stage 6: **my own game.** Choose who and what, put trees on a field, test it, let a friend play, then change one thing. If trees block every way, the page says so kindly.
- Stage 7: **teach the phone.** The child draws two things several times and the phone learns them. Then it guesses new drawings and the child says if it was right. Every answer becomes one more example. It runs only on this phone, without a camera and without internet. Its limits are part of the lesson.
- Stage 8: **my plan.** Five questions with pictures, then "tell it at home and at school". No name and no marks are asked for.

## 12. Links

### Data
`src/data/resources.json` holds every item we use from the resource file:

```json
{
  "id": "storyweaver-gu",
  "section": "A",
  "sourceName": "StoryWeaver, Gujarati stories",
  "url": "exactly as in the resource file",
  "nameKey": "link.storyweaver-gu.name",
  "ageText": "3-14",
  "ageMin": 3, "ageMax": 14, "stdMin": null, "stdMax": null,
  "audience": "child | teacher | helper | parent",
  "withAdult": false,
  "languages": ["gu"],
  "account": false,
  "data": "OFF | LD | ON",
  "reuse": "BY 4.0",
  "openFromIndia": false,
  "kind": "site | app | youtube-video | youtube-playlist | youtube-channel",
  "places": ["stage-1", "stage-2"],
  "sourceNote": "the Note column, word for word",
  "warningKeys": []
}
```

- **The build reads the tables in `docs/palana-resources.md` itself** and stops if the name, address, age text, account, data, reuse or note differs from the row there, or if `ageMin`, `stdMin`, `audience`, `withAdult` or `openFromIndia` does not follow from it. Nobody copies these by hand without a check.
- Rows with a class and no age keep `ageMin` empty and use `stdMin`. Where an age is needed, Std 1 counts as 6, Std 2 as 7, and so on.
- `warningKeys` point to short spoken warnings for notes that matter to a child, such as "made for a computer", "may show ads", "the exam has a fee".
- **No words that a child or parent sees live in `resources.json` or in `src/lessons/`, only keys.** (`sourceName`, `ageText` and `sourceNote` are there only for the build to compare, and are never shown.) All words are in the two word files, so every word goes through approval and gets a recording.

`src/data/link-status.json` holds, for each id: `checkedUrl`, `lastOpened`, `openedBy` (`file`, `auto` or `palana`), `lastTried`, `result`, `title`, `note`. **If `checkedUrl` is not the same as the link's address now, the old check does not count.**
The 106 links that were in the file on 23 December 2026 start with `lastOpened: 2026-12-23`, `openedBy: file`, because the resource file records that check. A link or address added later starts with **no date** and stays hidden until it is checked. **So links hide after 27 January 2027 unless checked again.**

### A link is shown only if all are true
1. Its address is exactly in sections A to O of the resource file.
2. It opened in the last 35 days, checked automatically or by a person in Palana.
3. It is not marked "moved", "changed", "dead" or "not opened".
4. The owner has approved **this exact address** (`approvedUrl`). If the address changes, the approval is gone. YouTube items also need the owner's note that a person watched them.

The live build leaves out anything that fails, including its `/go/` page. Pages are sent with every outside link hidden, and the phone shows a link only after checking it, so if anything goes wrong no link shows. **The phone checks points 2 and 3 again** on every page with links and on `/go/` pages: when online it reads a small status file from our own site, and **until that answer is here no outside link shows**, because a page that was saved on the phone cannot know that a link has died. If the answer does not come, it is the same as without internet. For "today" it uses the latest of the phone's date, the build date and the date of the status file, so neither a phone clock set back nor a page that was saved long ago can keep old links alive. The status file also says when a link is not approved any more. When the phone is offline, outside links are hidden, except apps marked "works offline". Those stay on our page and say "open it from your phone", as long as the newest status file this phone has seen, or the page if it is newer, says that they are fine. A video that is already open keeps its Close button when the signal drops.

**Every link check also rebuilds and republishes the site**, so a moved or dead link disappears for everyone at once, not at the next change. If the newest version cannot be built, the last good version is published again with the newest link results, links that the owner took out are hidden there too, and the job ends red so that somebody looks. The status file says which version is online, and if it is the test or the live site. Before launch this applies only to the test site. The same steps publish the live site as soon as the owner switches it on (section 18b). There, a link that the owner does not approve any more is hidden in an older version too.

If a stage has no links left, its links area disappears and our own lessons carry on. The test build may show links that fail only point 4, with a "not approved yet" label. The check desk (test build only, never for children) also lists hidden links, so the helper can open them again.

### Link checker results

| Result | When | What happens |
|---|---|---|
| OK | Opens a real page on the same site | `lastOpened` = today |
| Moved | Sends you to another address for good, or to a different site for any reason | Hidden at once. Reported. The owner updates the resource file, and the new address needs a new check and a new approval |
| Changed | Same address, but the page title shares no main word with the saved title. A closed site can be taken over by adverts or worse | Hidden at once, until the owner has looked at it |
| Dead | Page not found, site name gone, or YouTube says the video is removed or private | Hidden at once. Reported |
| Not opened | The helper in Palana tried and it did not open | Hidden at once |
| Could not check | Blocked, timed out, server error, certificate error | **Never counts as OK.** `lastOpened` does not change, so the link runs out by itself. Goes on the Palana helper's list |

- **A bad mark stays until the right thing clears it.** "Could not check" clears nothing, and one bad mark never replaces another: a link can have two, and both must be cleared. Moved: cleared only by a later automatic opening of the same address. Dead: the same, or the helper opening it on a later day. Not opened: cleared only by the helper opening it. Changed: cleared only when the owner approves the page's **new name** (`approvedTitle`, filled in by the check desk). An older approval never clears it. Only then is the saved title replaced.
- Common words such as "free", "online" or "for" do not count as main words. A title about betting or adult content always counts as changed.
- Small same-site changes (adding `/`, or `http` to `https`) are not "moved".
- YouTube answers normally even for removed videos, so those use YouTube's own oEmbed answer.
- **India-only sites:** the 13 marked "Opened from India" and Infosys Springboard ("Opens only in some countries, India included"), 14 in all. A failed automatic check of these is always "could not check", never "dead", "moved" or "changed", because the file warns that a check from abroad may be wrong. Only the helper in Palana can mark them opened or not opened.
- **The helper's result:** each mark has its own day and the address that was opened. A mark from last week counts for last week, never for today, and a mark for an older address does not count at all. "Opened" sets `lastOpened` to that day with `openedBy: palana`. "Not opened" hides the link at once. The owner pastes the helper's message into a Claude session. A script reads it, refuses anything it does not understand, and shows what changed. This is a check result, not an approval, so Claude may save it.
- The checker runs on GitHub's computers, because the coding machine cannot open most of these sites. From Phase 4 it runs every Monday at about 6:47 in the morning in Palana. GitHub runs weekly jobs only from the main branch, and may pause them in a quiet project. On 24 December 2026 GitHub did not start a test of this timer within two hours, so it is not proven yet: Phase 5 was built on that same day, before the first Monday, so **the owner looks on Monday 28 December** (`docs/launch-checklist.md`, A5). Until a "Scheduled" run is there, the owner can press "Run workflow". If it stops, links hide themselves, which is the safe result. The report also lists every link that hides itself in the next 3 weeks unless a person opens it.

### YouTube
- Playable inside our site: 2 kakko songs, the matra playlist and Sameer's playlist. Use `youtube-nocookie.com`, load only after a tap, never autoplay.
- The other 5 are channels, which YouTube does not allow inside other sites. They open YouTube itself, only behind "for bigger children" (12+ or 14+ as in the file).
- **One video at a time.** The matra playlist is for ages 5 to 8, so our page shows its videos as numbers drawn by us (never YouTube's own pictures, which would contact YouTube before a tap) and plays only the one tapped. It uses the approved playlist's own address plus the number, so no new address is needed. The next never starts by itself.
- When a video ends, our page removes the player at once and shows "Well done" with our own next step, so the child never sees suggested videos. Use `rel=0`, and a frame that cannot open new windows or leave our page. Phase 1 must test that this works. If it cannot be made safe, **the video leaves the child pages**. At most it is listed on the Parents page as "watch together", and the owner is told. Small children are never sent to YouTube itself.
- The approval stores which videos the person watched. The link checker checks each of those videos separately and compares the playlist with that list. If a playlist changes, the new or changed videos stay hidden until someone has watched them.
- Never download or upload again.

### Allowed addresses that are not in A to O
`tel:` numbers from the resource file's helpline table, the WhatsApp share action, and the `youtube-nocookie.com` form of an approved YouTube link. Nothing else.

## 13. Approvals

`src/data/approvals.json` is edited **only by the owner**. Claude never writes in it after creating it empty, and `.claude/settings.json` will block Claude's edit tools on it. **Making that lock is the first job of Phase 1**, before anything else.

| Part | Fields | Needed for the live site |
|---|---|---|
| Links | `approvedBy`, `approvedOn`, `approvedUrl`; after a page changed also `approvedTitle`; for videos also `watchedOn` and `watchedVideos` | Each link |
| Gujarati lines | `approvedBy`, `approvedOn`, `approvedText` | Each line, also the Gujarati that stands on the English pages (letters, words, the name of the language). If the text changes later, it is a draft again |
| Safety lessons | `approvedBy`, `approvedOn`, `role` (teacher or health worker), `approvedVersion` | Each safety lesson, **as well as** the Gujarati approval. `approvedVersion` is made from all its words and pictures. Any change makes the whole lesson a draft again |
| Recordings | `approvedBy`, `approvedOn`, `approvedText`, `approvedFile` | Each recording. If the line or the sound file changes, the old recording is not played |
| Facts | `confirmedBy`, `confirmedOn` | Scholarship amounts and writing direction. Hidden until a person with initials and a real date confirmed them |
| Helplines | `calledOn` | **Never hides a number.** 1098, 112 and 14416 always show. Calls not yet made only block the launch checklist |

Use initials, not full names, because the project is public.

**Check desk (`/check/`, test build only)** has two simple lists:
- **For the helper in Palana:** links to open. Tap, look, mark "opened" or "not opened", then send the result to the owner with the phone's own share button.
- **For a teacher or health worker:** every line of each safety lesson in both languages, and a button to look at the lesson with its pictures. Their initials and their work (teacher or health worker) are typed separately from the owner's.
- **For the owner:** everything in the table above: links, watched videos, Gujarati lines, safety lessons, recordings, facts and helpline calls. First paste the file as it is now on GitHub, so nothing newer gets lost. Tick, then copy one ready block to paste over everything in `approvals.json` on GitHub. The desk fills in the exact address, text, version and file mark by itself, so nobody has to work them out. The person's initials and the date are typed by the owner. A teacher or health worker can use the same page and send their block to the owner.

It sends nothing by itself. It uses no form and no server.

**Two builds**

| | Test | Live |
|---|---|---|
| Unapproved links | Shown, "not approved yet" | Left out |
| Unapproved Gujarati | Shown, marked draft | Left out. If a page needs the line, the build stops and lists what is missing |
| Safety lessons without approval | Shown, marked draft | Left out |
| Check desk, frame-speed number | Yes | No |
| TEST ribbon and hidden from Google | Yes | No |

Tests of the live rules use pretend data in `tests/fixtures/`. The real approvals file is never filled in to make a test pass.

## 14. Parents and helpers page

With audio for every part:
1. **Agree on phone time at home:** learn first, then play. Kind words, no blame.
2. **How to help for 15 minutes a day**, even if you cannot read: sit, ask "show me", listen, praise trying.
3. **Why going to school every day matters.** This site is for before and after school, never instead.
4. **Scholarships:** State Examination Board, National Scholarship Portal, Digital Gujarat, MYSY, Navodaya. "Only trust the official site for exam dates."
5. **Money help without a website** (Namo Lakshmi, Namo Saraswati): text only, hidden on the live site until a school confirms the amounts.
6. **Helplines:** 1098, 112, 14416, and 1930 for online fraud.
7. **Privacy in two sentences** (section 17).

## 15. Words and sound

- All words are in `src/i18n/gu.json` and `src/i18n/en.json`, with the same keys. The build stops if one is missing in either.
- Short, spoken, village-friendly Gujarati. No heavy textbook words. No English words where a common Gujarati word exists.
- **Sound order for Gujarati:** our recording, else the phone's Gujarati voice (`gu-IN`), else no speaker button.
- **Sound order for English** (English pages, and English words inside Gujarati lessons): our recording, else the phone's Indian English voice (`en-IN`), else another English voice, else no speaker button. Each line is marked with its language, and **a voice of one language never reads the other**.
- Recordings: `public/audio/gu/<key>.m4a` and `public/audio/en/<key>.m4a`, small files (about 20 KB each).
- `docs/audio-script.md` and the line list in `docs/review-list.md` are made automatically from the word file (`npm run audio-script`): number, key, language (Gujarati or English), line, what it is for, recorded or not.
- Sound plays only after a tap or swipe.
- If a page has no recording and the phone has no Gujarati voice, a child who cannot read may get stuck. So **the live site needs recordings for everything on the path**, and the build reports any gap.

## 16. Saved on the phone

`localStorage`, with names starting `palana:` because the free test address is shared with other projects. For each animal: starting place, finished lessons, poster drawings, kite game settings, active minutes today, which parts of today's plan are done, the four-picture story, the chosen lines of the talk, what the child loves, the letter, the plan, the film lines, the child's own game, the cricket score, and the small drawings that the phone learned from. Also the last animal, the language, and whether this phone uses the simple village. From Phase 4 our own pages and lessons are saved too (section 18), and the last status file of the links with its day (`palana:links`, section 12). They hold nothing about the child. A "start again" button on the animal page clears one animal, after asking. If storage is full or blocked, the site still works and just does not remember.

## 17. Children's privacy and safety

- India's DPDP Act 2023 and Rules 2025: under 18 is a child, and tracking or targeted ads aimed at children are banned. A parent's checked consent is needed before using any child's data. The child rules take effect on 13 May 2027. So a later idea that needs any child's data is a "no" unless the owner decides otherwise with proper advice.
- **We collect nothing.** No accounts, forms, cookies, ads, analytics or trackers. No name, age, phone number, photo, voice or location. No microphone or camera on our pages.
- Like every website, the hosting company sees technical addresses of visitors. The site says this plainly on the Parents page. After every publishing, a check opens every file on the host and looks for cookies and for anything that was added (section 18b).
- No page contacts another website until the child taps something. No outside fonts, scripts, pictures or early connections.
- Safety lessons tell the child: it is not your fault, tell an adult you trust, call 1098. They are written with a teacher or health worker.

## 18. Technology

- **Astro**, static, TypeScript. No database. It sends plain light pages, which suits cheap phones.
- **Packages:** Astro and its official add-ons (`@astrojs/check`), Three.js (Phase 2), Playwright, Lighthouse, one QR library (Phase 4), plus `typescript`, `@types/node`, `@types/three`. Ask before adding anything else. Unit tests use Node's own test runner.
- Every page carries a strict safety rule in its own code (Content-Security-Policy): our own scripts, pictures and sounds only. No code inside a page, except one short line on Home that is allowed by its exact text: it looks if a child was here before, so the right Home shows at once and nothing jumps. Only video pages may hold a `youtube-nocookie.com` frame. So even a mistake in our code cannot contact another website.
- `npm audit` may list a build tool (`svgo` inside Astro). It only reads our own pictures while building and never reaches a phone. Do not "fix" it by going back to an old Astro.
- Pin Playwright to the version that matches the installed browser on the coding machine (1.63.0 on 23 December 2026).
- **Styles are shared files**, so a phone loads and saves them once, not again with every page. Only very small ones stand inside a page.
- **Offline (Phase 4):** a small service worker of our own (`src/client/sw.ts`). It saves our own pages and lessons only, never outside content.
  - It starts by itself 4 seconds after the first page is ready, so it never slows down the page the child is waiting for. The code, the small pictures and the still village for phones are saved first (about 250 KB), so a saved page never opens without its buttons and speakers. Then comes what the child can open next. Both languages together are about 3 MB, once. The build stops above 3.4 MB. The Parents page says this openly and shows when everything is saved.
  - Recordings: at most about 3 MB more a day, in the order of the lessons. Until a recording is saved, the phone's own voice speaks, and if it has no Gujarati voice, the speaker button hides without internet. With data saver on, pages and recordings each get about 300 KB a day. The Parents page always says how it is: being saved, a little every day, all saved, voices still coming, or no room on this phone.
  - Everything in 3D (code, models, pictures: the village, the lesson models, the celebration) is saved only on a phone or computer that has shown it. The still village is saved on every phone: the picture for phones first, the two for wider windows (about 180 KB) after the lessons, because a phone can be turned without internet too.
  - **Never saved:** the page before an outside link (`/go/`) and the check desk. The service worker never answers for the status file of the links, so that is always the newest one. So a saved page can never lead a child to a link that has gone bad.
  - **A new version:** each page opens in its newest saved form. A page that has changed, but is not saved yet, comes from the internet first, so a corrected lesson is seen at once, and a lesson that was taken away is gone. Without internet the older copy still opens. The older version is thrown away only when all of the new one is on the phone.
  - **A full phone:** what is needed least makes room: old files first, then the last recordings, then the older copy of the same page. No lesson gets lost on the way. The dates of the weekly link check do not count as a new version, so nobody loads the same lessons again.
  - Saved pages open at once. For a changed page, the saved one opens after 4 slow seconds, or when the server is in trouble, or when a public Wi-Fi shows its own page.
  - The free test address is shared with other projects, so everything saved carries our own folder in its name, and nothing of others is touched.
  - The live host must send our files exactly as they are. If it adds anything to a page, that page is not saved.
- **Home screen (Phase 4):** the phone can put our kite on its screen, and the site then opens like an app. Our pages never ask by themselves: only the Parents page has a button, or three pictures that show the way. On the test site the name says TEST.
- **WhatsApp and poster (Phase 4):** both carry only `https://palanalearns.com/`, written once in `src/lib/share.ts`. The build allows exactly these two WhatsApp addresses (Gujarati and English) and no other. On the test site both say "this address is not open yet". The QR code is drawn while the site is built, so no phone loads the QR library. A quarter of the code may be dirty and it still works.

```
SPEC.md  CLAUDE.md
.claude/         settings.json (blocks edits to approvals.json)
docs/            palana-resources.md  review-list.md  audio-script.md  launch-checklist.md  test-copy.yml
src/data/        resources.json  link-status.json  approvals.json  credits.json
src/i18n/        gu.json  en.json
src/lib/         progress, audio, link rules, starting game, day timer
src/lessons/     card types, lesson content, scenes
src/components/  button with picture and speaker, signs, header
src/three/       3D: numbers of the camera, kite, village, models of the lessons, celebration
src/pages/       pages for both languages
public/audio/    gu/ and en/ recordings
public/icons/    our kite for the phone's home screen
public/village/  finished 3D models of the village, and the pictures of all places
public/models/   finished 3D models of the lessons
scripts/         build rules, link checker, audio list, list of what is saved offline, launch and host checks, models/ (Blender)
tests/           unit, build (live rules), browser, fixtures (pretend data)
.github/workflows/  checks, link check, publishing
```

**Room for later:** content is grouped by audience (`children` today). A new audience can be added as a new folder and map area without changing the children's pages.

### 3D: the village on Home (Phase 2, made new on 24 December 2026), the lessons and the celebration (25 December 2026)
- Three.js without React, for three things: the village on Home, the models in the lessons, and the celebration at the end of a stage (`docs/superpowers/specs/2026-12-24-premium-3d-design.md`; the owner agreed). Everything works fully without 3D.
- **The pictures of the places** on the pages of Stages 0 to 3 are photographs of the same 3D village, taken from where the camera's flight ends (`node scripts/stills.ts places`): about 33 KB each for a phone, 70 KB for a wide window. Those of Stages 4 to 8 are drawn in Blender with the same trees, light and colours (`scripts/models/road.py`). A wide one is saved only on a phone or computer that has shown it.
- **A still picture first.** `scripts/stills.ts` photographs our own 3D village. The picture for phones is about 60 KB and counts in the 200 KB of Home. The 3D loads after the page is ready and fades in over it. The site works fully without 3D.
- **The models are our own**, drawn by the programs in `scripts/models/` with Blender (a free tool). The finished files lie in `public/village/`, so the site is built without Blender. Sunlight and shadows are painted into them beforehand, so a cheap phone does not have to work them out.
- **Limits:** under 25,000 polygons on phones and tablets, under 150,000 on computers (the owner agreed on 24 December 2026), no 3D file over 1 MB, 30 frames a second on a cheap Android phone. The full village is only for a computer: a mouse, a window of 700px or more, and 4 GB memory or more.
- **One set of numbers** (`src/three/view.ts`) says where the camera and the places stand. The page, the still picture, the 3D and the Blender programs all use it, so a name never slips off its house.
- **Stay with the still picture when:** data saver is on, "reduce motion" is on, the connection is slow, the phone has no WebGL, no graphics chip or less than 2 GB memory, or a 3D file does not arrive. When the 3D runs under 30 frames a second for 3 seconds, it first draws fewer dots. If that is not enough, the still picture comes back, and the phone remembers it. Fewer than 10 frames in the first 0.66 seconds: at once. When a call or another app takes the graphics away, the still picture comes too, but nothing is remembered: the next visit is 3D again. A picture button also switches between both, and the child's choice is remembered too.
- The question "does this phone have a real graphics chip?" is asked beside the page (`src/client/chip.ts`), after the page is ready. So a weak phone never stands still while it waits for the answer.
- A new child gets the 3D too, on a strong phone with a good connection (about 0.6 MB, once). Before, new children never saw it.
- **The finger on the kite:** a pull of more than 8px moves the kite and opens nothing. A plain tap opens the next step. A swipe up or down moves the page as always. Holding the kite opens no menu of the browser.
- **The flight to a place** takes 0.7 seconds and never more than 1.1 before the page opens. The first tap counts. After the flight nothing is drawn any more, so the phone has all its strength for the next page. Back shows the whole village again, and so does a page that does not come for 8 seconds.
- **The kite never lies on a roof, also not in the picture.** The kite flies over the open field. But a child sees only the picture, so no part of the kite, its tail or its string ever covers a roof, whatever a finger does: it glides along above the roofs, and the tail blows to the open middle. `tests/unit/kite-and-roofs.test.ts` tries this in ten window sizes. The kite is never over the road. There are no wires in the picture, and no words or signs inside the models.
- On the test site the number in the corner of the village is the frame speed, and `?3d=keep` at the end of the address shows 3D even when it is slow.
- 3D stops drawing when it is not on the screen. A fast screen (90 or 120 frames a second) is drawn every second time, so the phone stays cool.
- The names and the kite are normal page buttons over the picture, so they work the same with and without 3D, and with a keyboard.
- **Models in the lessons** (`src/three/model.ts`, `public/models/`). On some cards the drawn thing becomes a 3D model at the same place, only on a strong phone and only for the card that is open. One model: under 8,000 triangles and under 200 KB.
  - A finger that goes sideways on the model turns it. A swipe up or down still moves the page, and a swipe beside the model changes the card as always. Two small arrows show that it can be turned, until the child has turned it. When nobody touches it for a while, it stands still and the phone rests.
  - A tap (or Enter on a keyboard) speaks the word, and the model does its own thing (the puppy wags its tail, the top spins).
  - A model that explains something (floating, shadow, paper bridge) never comes before the child has made a guess, so it gives no answer away.
  - Too slow, no graphics chip, "reduce motion", data saver, 3D switched off on Home, or the file does not come: the drawn picture stays, and the lesson goes on.
- **The celebration** (`/party/`). After the last lesson of a stage the big kite leads there once, and then to the next stage. The kite climbs and makes a loop, flowers rain, the child's animal jumps, and from Stage 4 the thing of that stage stands beside it. In Stages 1 and 2 the cloud over the next place goes away.
  - It plays once, about 9 seconds, and the button to go on is there from the beginning. No points, no numbers, no "again".
  - It comes only for a stage on this child's own way. A child who starts at Stage 3 gets none for Stages 1 and 2. On the stage page a picture button shows it again, for somebody at home.
  - When 3D is not ready after 2.6 seconds, or cannot be shown, the drawn celebration plays instead: the still village, the drawn kite that comes from far away and makes its loop, falling flowers. With "reduce motion" nothing moves.
  - Under 25,000 triangles on a phone or tablet, the animal and the thing of the stage included. For that the birds stay away, and in Stages 4 to 8 also the bus, the hens, the ducks, the small people and, on tablets, some small plants.
  - A kite never comes before a roof, not even while the camera flies back: in 3D the kite appears when the camera is home.

## 18b. Launch (Phase 5)

The steps for the owner are in `docs/launch-checklist.md`. Claude never deploys, publishes or buys.

- **Live host: GitHub Pages**, the same as the test address. It is free, sends our files as they are, and publishes again after every link check, so a dead link is gone for everybody within minutes. A host or a "proxy" that adds counters, cookies or its own code to pages is not allowed.
- **One switch, only for the owner:** the GitHub variable `PALANA_SITE`, with the word `test`, `live` or `off` (`src/lib/launch.ts`).
  - No word: the test site on the free test address, as before.
  - `live` is accepted only when `palanalearns.com` is the custom domain of the project, because the poster and the WhatsApp message lead there.
  - With our own address and no word, **nothing is published**. So drafts can never replace the live site because a setting got lost. The word `test` is refused too while the live site is online, or while our own address does not answer.
  - With `live`, but GitHub Pages switched off, the run is red, because then dead links would not disappear.
  - `off`: nothing is published. The owner needs it to take the site down, because every run would put it online again.
  - Files from an earlier try ("Re-run failed jobs") are refused, because nobody asked again which site belongs there.
  - The live site is built only when every needed line is approved (section 13). If a newer version cannot be built, the last good live version stays, with the newest link results. **It keeps only what the owner still approves today:** links, single videos, safety lessons, recordings and school facts that were taken back disappear from it too (`src/lib/approvals.ts`). If the approvals file cannot be read, all of these are hidden.
  - A link whose Gujarati name is not approved stays away. It never stops the site.
- **After the launch the test site moves** to a second small project of the owner (`docs/test-copy.yml`). GitHub gives one address to each project, and drafts and the check desk must not stand on the live address.
- **Changes after the launch:** everything on the main branch goes online by itself. So Claude works on a separate branch (also for the helper's monthly link results, which the owner merges the same day), the owner looks at it on the test copy (it can build any branch), and the owner merges it. New Gujarati lines still need approval first.
- **"Ready to launch?"** (`scripts/launch-ready.ts`): a list on the page of every run on GitHub, counted from the real approvals. It says what must be done (every Gujarati line, no mistakes in the files, calls to 1098, 14416 and 1930, 112 confirmed at the police station, recordings for everything on the path as section 15 says) and what stays away without an approval (links, safety lessons, other recordings, facts). It also says when a computer last opened the links. It only reads.
- **Host check** (`scripts/check-host.ts`): the build writes `files.json` with the fingerprint of every file. After every publishing the check opens every file on the address. It is red if one is missing or changed, if the host sets a cookie or adds a header that reports to somebody, if a lost address does not show our own page, or if http or www do not lead straight to the right address. One single answer with a cookie is enough, even if all later ones are clean.
- `files.json` is never saved on a phone.

## 19. Reuse and credits

| Use | Items |
|---|---|
| May copy or translate with credit | StoryWeaver books (not read-aloud videos), PhET, Spoken Tutorial (same licence), Wikipedia, Microsoft AI for Beginners, Google ML Crash Course |
| Non-commercial only, so the site stays free | Khan Academy, Code.org, CS50x |
| Link only, never copy text, pictures or files | Textbooks, NCERT, G-Shala, Read Along, BBC, British Council, company academies, and anything else marked ARR |
| YouTube | Play inside with `youtube-nocookie.com`, or link |

Up to Phase 4 nothing is copied from any learning website. All lessons, art and models are our own. The only work of others that reaches a phone is Three.js (MIT) and a small helper from Vite (MIT), the tool that packs our code. Both stand on the Thanks page with their full licence. Each copied thing gets a credit in `src/data/credits.json`: title, maker, licence, address as plain text, and what we changed. The build stops if a part is missing, and a test compares the list with the packages that reach the phone.

## 20. Checks after every phase

Fix the cause of any failure, repeat until they pass, and show the output.

1. **Build** must stop if: a link is not in A to O; a Stage 0 to 3 item needs an account; any text is missing in Gujarati or English. It must also stop if an item differs from its row in the resource file, an Explore topic has more than 6 links, a child page holds an 18+, teacher or helper item, **something shown** relies on an approval for an older address or text (an item that is simply left out does not stop the build), words sit outside the two word files, or a built page holds an address that is not allowed. Each rule has a test that breaks it on purpose.
2. **Link checker:** every link listed as OK, moved, changed, dead, not opened or could not check. Tests prove that "could not check" never brings a hidden link back.
3. **Playwright, 360px wide:**
   - First lesson in 2 taps, first card active within 10 seconds on a slow connection, and the lesson can be finished.
   - Progress stays after a refresh. Two animals keep separate progress.
   - The language switch works on every page.
   - No cookies. No other website contacted before a tap.
   - Every button at least 48px, with a picture and a word. The speaker shows when there is sound and hides when there is none.
   - Links older than 35 days, and links marked moved, changed, dead or not opened, are hidden on the phone, also on `/go/` pages and with the phone clock set back.
   - A video plays only after a tap, stops at its end, and does not lead anywhere else.
   - Help on every page with the right numbers.
   - Every lesson card fits on the screen, also on a short phone (360 by 640), with Next in sight, because a small child does not know how to scroll. Also after a wrong and a right answer, so no hint is cut off. Tested at the four tightest screen heights (640, 641, 731 and 801px).
   - Nothing a child types, draws or chooses leaves the phone, and no page asks for the camera.
   - From Phase 2: all of it again with 3D off. From Phase 4: all of it again offline, on a phone that saved our pages and then lost the internet. Left out there are outside links, loading over the internet and the check desk, because they need the internet, and the tests of where things stand on the screen (every card fits, the speakers of every card, tablet and computer, soft page changes), because it is the same page both ways. One more test opens every page of ours without internet and looks at its pictures, speakers, Help and language switch.
   - From Phase 4: a test reads the QR code from the colours on the screen and on paper, and the poster is exactly one A4 page.
   - Home on 17 window sizes from 320px to 2560px: every name stands on its house, nothing is cut off, the picture fills the window. In 3D: the kite follows the finger and opens nothing, a swipe still moves the page, two quick taps open one page, a lost 3D file leaves a working page.
   - Every page on a tablet (820px), a small laptop (1366px) and a big screen (1920px): nothing is cut off, no line is too long, the page uses the room. Every lesson card fits without scrolling at 820 by 1180, 1024 by 600, 1366 by 650, 1920 by 1080, 1093 by 520 (a laptop with the page zoomed) and on a phone that lies on its side (740 by 360, 640 by 360), also after an answer. When all the bars of the browser are there (290px high), at least the beginning of every answer is in sight. With the page zoomed to 125%, 150% and 200% on a small phone, Back, Next and the numbers for help are not cut off. In a browser from before spring 2023 the cards look plainer, but nothing lies over anything.
   - **Models in the lessons:** the finger turns the model and does not change the card, a tap speaks, only the open card draws, a model never comes before the guess, and without 3D the drawn picture stays.
   - **Celebration:** it comes once after each stage on the child's own way, in every window size the words do not cover the kite, the kite and its tail never come before a roof (drawn and in 3D, at every moment), a phone or tablet never draws more than 25,000 triangles, the button to go on works from the first moment, a slow phone gets the drawn one, and nothing starts twice.
   - The picture on top of a stage page is low in a low window, so the lessons can be seen. When the wide picture was not saved, the small one takes its place, and without both there is no sign of a broken picture.
   - Page changes: the tapped picture has the same name on both pages, no name is used twice, Back works, quick taps open the page once, every change is soft on a phone that saved our pages, and nothing moves with "reduce motion".
   - From Phase 5: the live site, built with pretend approvals: first lesson in 2 taps, every page opens with no mistake, no cookies, no other website and no sign of the test site, and it works without internet. The build stops if a button leads to a page that is not there. The host check is tried against pretend hosts that set a cookie, add a counter, lose a page or send the wrong one.
4. **Lighthouse mobile, slow connection:** performance 90+, accessibility 95+. Home under 200 KB before 3D, the still picture included. Home is measured twice: as a new child sees it, and as a child who was here before sees it (map and daily plan).
5. **Screenshots** of every page at 360px, in both languages, and of every kind of page and lesson card on a tablet and a computer. Look at them, compare with sections 5 and 6, list the differences, fix them.
6. **A subagent** reviews the work against this file and the hard rules. It reports only gaps in correctness, child safety or requirements, not style.

**Only people can check these, so never report them as passed:** 30 frames a second on a real cheap phone; how the Gujarati sounds; whether a small child understands; whether the helplines answer from Palana; whether India-only links open.

## 21. Phases

Stop after each phase and wait for "go".

**Phase 1, first working version.** First the approvals lock (section 13). Then Home, animal picker, starting game, language switch, Help, Parents page, Stage 1 with the first 10 letters and Stage 1 links, kite game, going-outside page, check desk, test address, and all checks from section 20. Tell the owner how to open it on a phone.

**Phase 2.** 3D village with its 2D version, Stages 0, 2 and 3, remaining letters, barakhadi, numbers, daily plan, Help with school.

**Phase 3.** Stages 4 to 8, "What do you love?" projects, Explore with picture topics and at most 6 of the best items per topic. Never show the whole file. The owner sees the picks before they are final.

**Phase 4.** Offline use after the first visit for our own pages and lessons, QR poster and WhatsApp share (both carry only the live address, never the test one), add to home screen, Credits, speed, automatic weekly link check that hides links that stop working.

**Phase 5, get ready to launch.** Run every check again and write a launch checklist. **Do not deploy, publish or buy anything.** Give the owner simple steps to do it, including the live host, the web address, a check that the host adds no cookies, and calling 1098, 14416 and 1930 from Palana. **Do not test-call 112**, a real emergency line: ask the local police station how to confirm it.

### End of every phase
Say in simple English what works and what does not yet. Update `docs/review-list.md`. Save with a git commit. Give the exact short prompt for the next phase. Stop.

## 22. Risks

| Risk | What we do |
|---|---|
| Gujarati not approved in time | Build and test as draft. The live build refuses until it is approved |
| No teacher or health worker found | Safety lessons stay off. Helplines still show |
| The Palana helper stops checking | Those links hide themselves. Our own lessons still work |
| Phone date is wrong | Set forward: links may hide, lessons still work. Set back: the build date is used instead |
| Many sites block automatic checks | They go on the helper's list. If the list is too long, the owner chooses which to keep |
| A good site turns bad | The 35-day limit, the title-change warning, and easy removal in one file |
| The web address runs out, and a stranger buys it | Automatic renewal, pay for several years, the address is verified on GitHub. The checklist asks every year |
| The host adds cookies or its own code | The host check after every publishing goes red. The checklist says how to take the site down at once |
| GitHub retires a tool that the workflow uses | It happened in September 2026 with Node 20, before our publishing steps had ever run. They now use the newer versions. If a run is red, the last version stays online |
| GitHub cannot serve the test address | The owner can still open it on a computer on the same Wi-Fi |
