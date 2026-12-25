// "Teach the phone": two things, three drawings of each, then a test. The child says whether the phone was right,
// and a miss becomes one more example. The phone learns from it, exactly as Stage 7 explains.
import { extent, guess, look, type Strokes } from '../lib/learner.ts';
import { $, all } from './choose.ts';
import { finish, lastAnimal, load, save, type Learned } from './store.ts';
import { read, say, sayKeys, text } from './sound.ts';
import { drawStrokes } from './paper.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';

const EACH = 3, TESTS = 5, MOST = 40;
const animal = lastAnimal();
const template = $<HTMLTemplateElement>('[data-faces-of]').content;
const face = (id: string) => template.querySelector(`[data-of="${id}"]`)!.cloneNode(true);
const known = (id: unknown): id is string => typeof id === 'string' && !!template.querySelector(`[data-of="${CSS.escape(id)}"]`);
const old = load(animal).learned;
const good = old && Array.isArray(old.pair) && old.pair.every(known) && Array.isArray(old.seen) && old.seen.length >= 2 * EACH;
let learned: Learned = good ? old : { pair: ['ball', 'kite'], seen: [] };
let picked: string[] = [];
let tests: { right: boolean; strokes: Strokes }[] = [];
let testing = false, said: 0 | 1 = 0, strokes: Strokes = [];

const paper = $<HTMLCanvasElement>('[data-paper]');
const c = paper.getContext('2d')!;
let box = 0;
function size() { const k = Math.min(2, devicePixelRatio || 1); box = paper.clientWidth; paper.width = paper.height = Math.round(box * k); c.setTransform(k, 0, 0, k, 0, 0); draw(); }
function draw() { c.clearRect(0, 0, box, box); drawStrokes(c, strokes, box, '#14274A', 0.035); }
let down = false;
const add = (e: PointerEvent) => {
  const r = paper.getBoundingClientRect(), s = strokes.at(-1)!;
  const x = Math.round(((e.clientX - r.left) / r.width) * 100), y = Math.round(((e.clientY - r.top) / r.height) * 100);
  if (s.length && Math.abs(s.at(-2)! - x) + Math.abs(s.at(-1)! - y) < 2) return;
  s.push(x, y); draw();
};
paper.onpointerdown = (e) => { if (!$('[data-guess-row]').hidden) return; down = true; paper.setPointerCapture(e.pointerId); strokes.push([]); add(e); };
paper.onpointermove = (e) => { if (down) add(e); };
paper.onpointerup = paper.onpointercancel = () => { down = false; };

const screen = (name: string) => { all('[data-step]').forEach((s) => { s.hidden = s.dataset.step !== name; }); scrollTo(0, 0); };
const note = (key = '') => { $('[data-note]').textContent = key ? text(key) : ''; };
const keep = () => save(animal, (s) => { s.learned = learned; });
/** The two things take turns, so that both get the same number of drawings. */
const turn = (): 0 | 1 => (learned.seen.length % 2) as 0 | 1;

function next(...words: string[]) {
  strokes = []; if (paper.clientWidth) size();
  $('[data-guess-row]').hidden = true; $('[data-draw-row]').hidden = false;
  const key = testing ? 'teach.test' : 'teach.draw';
  $('[data-title]').textContent = text(key);
  all('[data-says]').forEach((s) => { s.hidden = (s.dataset.says === 'test') !== testing; });
  $('[data-target]').replaceChildren(...(testing ? learned.pair.map(face) : [face(learned.pair[turn()])]));
  const [n, on] = testing ? [TESTS, tests.length] : [2 * EACH, learned.seen.length];
  $('[data-beads]').replaceChildren(...Array.from({ length: n }, (_, i) => { const b = document.createElement('i'); b.classList.toggle('on', i < on); return b; }));
  sayKeys(...words, ...(words.length && testing ? [] : [key, ...(testing ? [] : [`teach.${learned.pair[turn()]}`])]));
}
function begin(test: boolean) { testing = test; tests = []; screen('draw'); size(); note(); next(); }
function result() {
  const right = tests.filter((x) => x.right).length, missed = tests.filter((x) => !x.right);
  $('[data-right]').textContent = String(right); $('[data-all]').textContent = String(tests.length);
  $('[data-missed]').hidden = !missed.length; $('[data-nomiss]').hidden = missed.length > 0;
  $('[data-missed-list]').replaceChildren(...missed.map((m) => { const e = document.createElement('canvas'); e.width = e.height = 184; drawStrokes(e.getContext('2d')!, m.strokes, 184, '#14274A', 0.05); return e; }));
  screen('result'); sayKeys('teach.result', missed.length ? 'teach.where' : 'teach.nomiss');
}
$('[data-ok]').onclick = () => {
  if (extent(strokes) < 25) { note('teach.small'); sayKeys('teach.small'); return; }
  if (!testing) {
    learned.seen.push([turn(), look(strokes)]); keep(); note();
    if (learned.seen.length >= 2 * EACH) begin(true); else next();
    return;
  }
  said = guess(learned.seen, look(strokes)); note();
  $('[data-said]').replaceChildren(face(learned.pair[said]));
  $('[data-draw-row]').hidden = true; $('[data-guess-row]').hidden = false;
  sayKeys('teach.guess', `teach.${learned.pair[said]}`);
};
$('[data-clean]').onclick = () => { strokes = []; draw(); };
all('[data-was]').forEach((b) => { b.onclick = () => {
  const right = b.dataset.was === '1';
  tests.push({ right, strokes });
  // Right or wrong, the phone now knows one more drawing with its true name. The oldest ones make room.
  learned.seen.push([right ? said : said === 0 ? 1 : 0, look(strokes)]);
  if (learned.seen.length > MOST) learned.seen.splice(0, 2);
  keep();
  if (tests.length >= TESTS) return result();
  const words = right ? 'teach.again' : 'teach.learned';
  note(words); next(words);
}; });

all('[data-thing]').forEach((b) => { b.onclick = () => {
  const id = b.dataset.thing!, i = picked.indexOf(id);
  if (i >= 0) picked.splice(i, 1); else { picked.push(id); if (picked.length > 2) picked.shift(); }
  all('[data-thing]').forEach((x) => x.setAttribute('aria-pressed', String(picked.includes(x.dataset.thing!))));
  $('[data-begin-row]').hidden = picked.length !== 2;
  say(read(b, 'hear'));
}; });
$('[data-begin]').onclick = () => { learned = { pair: [picked[0], picked[1]], seen: [] }; begin(false); };
$('[data-more]').onclick = () => begin(true);
$('[data-new]').onclick = () => { screen('pick'); sayKeys('teach.pick'); };
$('[data-told]').onclick = () => { finish(animal, 'teach'); $('[data-last-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); partyTime(); };
addEventListener('resize', () => { if (paper.clientWidth) size(); });
// A phone that has already learned goes straight to the test, so the child can show it at home.
if (good) begin(true);
