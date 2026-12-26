# Premium look with real 3D: design

The owner approved this design on 24 December 2026 ("Go ahead, start with the 3D village on Home").

## Why
Any parent, teacher or visitor should trust Palana Learns at first sight and feel proud of Palana, as with the site of a top university. Children should want to touch it. It must stay as light, safe and free as before.

## What we found
- On a computer the site is a narrow phone strip with empty blue on both sides. This hurts the premium feeling most.
- The 3D village was made of plain blocks. A new child never saw it.
- Heavy 3D is slow on cheap phones, so phones need a lighter version of the same scene.

## Three parts. Stop after each one and wait for the owner
1. **The village on Home** (this part). Warm sunlight, soft shadows, moving trees, water, animals and a bus. The child pulls the kite with a finger. Tapping a place makes the camera fly there. On a computer the village fills the whole screen.
2. **The whole site.** Every page gets a computer layout, better type and spacing, and smooth movement between pages.
3. **The lessons.** About 12 models to turn with a finger, and a 3D celebration at the end of each stage.

## Part 1: what the visitor sees
- **One scene** from the top of the page to the end of the map: sky, kite, village. The buttons stand on it. Before, sky and map were two different pictures.
- **A still picture first.** It is a photograph of the same 3D scene, taken by our own script. It shows at once on every phone, also on weak ones. On a strong phone the moving scene fades in over it, at exactly the same place.
- **A new child** sees the big kite with "Play" over the village. A child who was here before also sees the four places and their own animal, now as a 3D figure that holds the string.
- **Things to touch:** the kite (pull it, let go, it flies back), the four places (the camera flies there, then the page opens), and small surprises: the bus drives off and comes back, the duck dips, the buffalo lifts its head, birds fly out of the big tree. Nothing counts, nags or repeats by itself to keep a child here.
- **Clouds** float over places that this child has not reached, as before.
- **On a computer** the village fills the screen, and the mouse moves the view a little. Under it, "Today" and the other buttons stand side by side.

## Part 2: what the visitor sees
The owner said yes on 24 December 2026 ("Yes", to "Shall I start part 2, the computer layout and smooth movement on every page?").

- **Every page stands in the same Palana.** The sky of Home is on top of every page. The fields of our own village are at the bottom, and the Parents link stands on the grass. In between it stays calm: white buttons on light blue.
- **The place you flew to is the place you arrive at.** The pages of Stages 0 to 3 open with a picture of their own place: home, school, lake, bus stand. It is the same 3D village, photographed by our own script. Stages 4 to 8 have their drawn place on the same field, until part 3.
- **Pages change softly.** The old page melts into the new one in a quarter of a second. The picture that was tapped flies to its place on the next page. From Home, the whole village becomes the picture on top of the stage page. The top buttons do not move. With "reduce motion", or in an older browser, pages simply open as before.
- **Three sizes.** Phone (up to 699px): as today, with better type and more air. Tablet (700 to 999px): one wide column, three buttons in a row. Computer (from 1000px): up to 1160px wide, big headings on the left, four or five buttons in a row, and two columns where a page has two parts (picture and answers, game and rules, poster and how to print it).
- **On a computer the name of the site stands at the top left** of every page and leads Home. Home, Listen, language and Help are at the top right, exactly where Home has them.
- **Lessons on a computer:** the question is on top, the thing to look at on the left and the answers on the right, both big. Everything fits without scrolling, with Next in sight, also on a small laptop.
- **Text stays easy to read:** never more than about 80 letters in a line.

What stays: the colours, the kite as the only loud thing, the phone's own Gujarati letters, big buttons with picture, word and speaker, no new Gujarati lines, no new package. Home stays under 200 KB, and all pages together under 3.4 MB on the phone.

## Part 3: what the visitor sees
The owner said yes on 25 December 2026 ("Start part 3", to "Shall I start part 3, the 3D models in the lessons and the 3D celebration after each stage?").

- **A drawn picture comes to life.** On some lesson cards the picture of the thing (puppy, crocodile, ship, ball, duck, kite, drum, spinning top, rickshaw, rocket, elephant, cat, dog, lion) becomes a 3D model at the same place. The child turns it with a finger, also a little up and down, and it turns on softly. It shows once by itself that it can be turned, with two small arrows on the ground. The arrows go when the child has turned it.
- **A tap still does what it did:** the word is spoken. The model also does its own thing: the puppy wags its tail, the crocodile opens its mouth, the top spins, the rocket lifts off and lands.
- **Models that explain something** stand in the pictures of Stages 4 to 8: things float and sink in a bowl of water, a finger moves the sun and the shadow grows and shrinks, a folded paper bridge carries coins, a computer and a robot to look at from all sides, a signpost with many ways. Never before the child has made a guess, so they give no answer away.
- **A celebration at the end of each stage,** on a page of its own with one button to go on. The camera comes from the place of that stage, the kite makes a loop and climbs, flowers rain, the child's own animal jumps, and the cloud over the next place goes away. From Stage 4 on, the thing of that stage stands beside the animal (boat, computer, spinning top, robot, rocket). It plays once, then all is calm. No points, no numbers, no "do it again". The stage page keeps a button to show it to somebody at home.
- **On a weak phone** the drawn picture stays on the card, and the celebration is the still village with the drawn kite coming from far away and flowers falling. With "reduce motion" nothing moves.
- **Stages 4 to 8 get their own place too:** laboratory, computer house, workshop, robot house and the globe, drawn with Blender and lit by the same sun as the village.

What stays: words, speakers, swiping and order of the cards. No new Gujarati line. No new package. A model is loaded only on a strong phone, after the page is ready, and only for the card that needs it. A swipe on the model turns it; a swipe beside it changes the card.

### Limits of part 3
| | |
|---|---|
| One model | under 8,000 triangles and under 200 KB |
| The celebration on a phone | under 25,000 triangles, model included |
| Saved on the phone | models only after they were seen once, like the village |

## Goals and limits
| | Phone | Computer |
|---|---|---|
| Polygons in view | under 25,000 | under 150,000 |
| Speed | 30 frames a second on a cheap Android phone | 30 or more |
| One 3D file | at most 1 MB | at most 1 MB |
| Home before 3D | under 200 KB, picture included | the picture may be larger |

- Weak phone, data saver, slow line or "reduce motion": the still picture stays. Everything works without 3D.
- Before the scene gives up on a slow phone, it first draws fewer dots. Only then the still picture returns.
- 3D never waits in front of the page: it loads after the page is ready.

## Never
- Kites near roofs, roads or wires, glass thread, kite cutting. No electric wires in the picture at all.
- Religious or political symbols (so no lotus in the lake: the owner, 26 December 2026), real names, real photos, letters or words inside the models (they could not be approved line by line).
- New Gujarati lines, where it can be avoided. Lines already checked stay as they are.
- Other people's code, fonts or models on the page.

## Ways we considered
1. **Our own models made in Blender, with light baked into them** (chosen). Looks like Gujarat, belongs to us, and is quick on phones because the light is already painted on. Costs the most work.
2. **Ready-made free models.** Quicker, but it would look like any other site, and every model needs a credit.
3. **A film instead of 3D.** Looks good, but cannot be touched and uses far more data.

## How it is made (Claude's calls)
- `scripts/models/` holds Python programs for Blender. They build every model, bake sun and shadow, and write `public/village/`. Blender runs only on Claude's computer. The site and GitHub need only the finished files.
- Files are plain glTF with small numbers (KHR_mesh_quantization), because our safety rule (CSP) forbids WebAssembly.
- Three.js draws them with materials that need no light, so a phone has little to do.
- `src/three/view.ts` holds the camera and the place of every button. The page, the still picture and the 3D scene all use the same numbers, so they always fit.
- One layout for tall screens and one for wide screens. Computers load an extra file with grass, leaves and flowers.

## Photos of the real Palana
The owner may send pictures of the school, lake, dairy and bus stand without people. They never go into this project. Until then it is a typical Gujarati village, and each place is its own program, so one place can be changed alone.

## How we know it is right
All checks of `SPEC.md` section 20, plus: number of polygons for phone and computer, size of every file, the buttons stand on their places at every width, the kite can be pulled and still opens the lesson with one tap, going back never shows a stuck camera, and pictures of every state looked at by eye. Speed on a real phone and the feeling of it can only be checked by a person.
