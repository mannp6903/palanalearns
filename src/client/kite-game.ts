// "Make your own kite game": play, change one rule, predict, make it yours, show someone.
// No lives, no losing, no scores against others, no cutting kites. The kite flies over open fields.
import { finish, lastAnimal, load, save } from './store.ts';
import { line, say, text } from './sound.ts';
import { maybeRest } from './day.ts';

type Rules = { wind: number; speed: number; weight: number; clouds: number; goal: number; shape: number; colour: number; name: number };
const READY: Rules = { wind: 3, speed: 4, weight: 4, clouds: 3, goal: 5, shape: 0, colour: 0, name: 0 };
const COLOURS = ['#C4125F', '#0B6E82', '#1E7B45', '#D45A00', '#6A3FB5'];
const SHAPES = [[[0, -34], [30, -4], [0, 38], [-30, -4]], [[0, -34], [30, -14], [18, 34], [-18, 34], [-30, -14]], [[-22, -28], [22, -28], [30, 4], [0, 36], [-30, 4]]];
// One round is 20 seconds. Only the test site may shorten it, for the automatic checks.
const PLAY_MS = (document.querySelector('.ribbon') && Number(new URLSearchParams(location.search).get('t'))) || 20_000;

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const animal = lastAnimal();
const rules: Rules = { ...READY, ...load(animal).kite };
const canvas = $<HTMLCanvasElement>('[data-sky]');
const c = canvas.getContext('2d')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 0, H = 0;
function size() {
  const k = Math.min(2, devicePixelRatio || 1);
  W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * k; canvas.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
}
size(); addEventListener('resize', () => { size(); draw(); });

let running = false, hold = false, y = 0.5, v = 0, clock = 0, left = 0, last = 0, count = 0, strong = 0;
type Thing = { x: number; y: number; r: number; on: boolean };
let clouds: Thing[] = [], stars: Thing[] = [];
const spread = (n: number, r: number): Thing[] => Array.from({ length: n }, (_, i) => ({ x: 0.5 + (i * 1.3) / Math.max(1, n) + Math.random() * 0.1, y: 0.12 + Math.random() * 0.55, r: r * (0.8 + Math.random() * 0.5), on: true }));

function star(x: number, yy: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, yy + Math.sin(a) * q); }
  c.closePath(); c.fillStyle = '#FFB81C'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#14274A'; c.stroke();
}
function draw() {
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#BFE6F7'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#8CCB88'; c.beginPath(); c.ellipse(W * 0.7, H + 26, W * 0.8, 74, 0, 0, 7); c.fill();
  c.fillStyle = '#1E7B45'; c.fillRect(0, H - 22, W, 22);
  for (const s of stars) if (s.on) star(s.x * W, s.y * H, s.r);
  const wind = Math.max(rules.wind, strong);
  const shake = calm ? wind * 0.2 : wind;
  const kx = W * 0.32 + Math.sin(clock * 1.7) * shake * 2.2, ky = y * H + Math.sin(clock * 5.3) * shake * 0.9;
  const turn = Math.sin(clock * 3.1) * shake * 0.045 + v * 0.25;
  c.strokeStyle = '#14274A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo(kx * 0.72, ky + (H - ky) * 0.72, 24, H - 26); c.stroke();
  c.save(); c.translate(kx, ky); c.rotate(turn);
  const shape = SHAPES[rules.shape];
  c.strokeStyle = '#14274A'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 34);
  for (let i = 1; i < 5; i++) c.lineTo(-i * 4 + Math.sin(clock * 6 + i) * (3 + shake * 0.6), 34 + i * 10); c.stroke();
  c.fillStyle = COLOURS[rules.colour]; c.beginPath(); shape.forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.fill();
  c.strokeStyle = '#FFB81C'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, shape[0][1]); c.lineTo(0, 34); c.moveTo(-29, -4); c.quadraticCurveTo(0, -20, 29, -4); c.stroke();
  c.restore();
  for (const k of clouds) {
    const x = k.x * W, yy = k.y * H; c.fillStyle = 'rgb(255 255 255 / .9)'; c.beginPath();
    c.arc(x - k.r, yy + 4, k.r * 0.7, 0, 7); c.arc(x, yy - 6, k.r, 0, 7); c.arc(x + k.r, yy + 4, k.r * 0.75, 0, 7); c.fill();
  }
}
function tick(now: number) {
  if (!running) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt; left -= dt * 1000;
  v += (hold ? -1.5 : 0.28 + rules.weight * 0.13) * dt; v = Math.max(-0.75, Math.min(0.75, v)) * 0.985;
  y += v * dt; if (y < 0.13) { y = 0.13; v = 0; } if (y > 0.76) { y = 0.76; v = 0; }
  const step = (0.08 + rules.speed * 0.045) * dt;
  for (const t of [...clouds, ...stars]) { t.x -= t.r > 20 ? step * 0.6 : step; if (t.x < -0.2) { t.x = 1.1 + Math.random() * 0.4; t.y = 0.12 + Math.random() * 0.55; t.on = true; } }
  for (const s of stars) if (s.on && Math.hypot(s.x * W - W * 0.32, s.y * H - y * H) < s.r + 34) { s.on = false; count++; $('[data-count]').textContent = String(count); }
  draw();
  if (left <= 0) return finishPlay();
  requestAnimationFrame(tick);
}
let after: (() => void) | null = null;
function play(then: () => void) {
  after = then; clouds = spread(rules.clouds, 30); stars = spread(rules.goal, 15);
  y = 0.5; v = 0; count = 0; left = PLAY_MS; $('[data-count]').textContent = '0';
  $('[data-play]').hidden = true; running = true; last = performance.now(); canvas.focus({ preventScroll: true });
  requestAnimationFrame(tick);
}
// The end of a round is a good moment to stop for today, in every round and not only the first.
function finishPlay() { running = false; hold = false; after?.(); maybeRest(15); }

canvas.addEventListener('pointerdown', (e) => { hold = true; canvas.setPointerCapture(e.pointerId); });
for (const e of ['pointerup', 'pointercancel']) canvas.addEventListener(e, () => { hold = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { hold = true; e.preventDefault(); } });
canvas.addEventListener('keyup', () => { hold = false; });

// The steps. One thing at a time.
const nextRow = $('[data-next-row]');
let onNext: () => void = () => {};
let onPlay: () => void = () => {};
function step(title: string, parts: string[], next: (() => void) | null, playThen: (() => void) | null, speak = true) {
  $('[data-title]').textContent = text(title);
  all('[data-title-for]').forEach((e) => { e.hidden = e.dataset.titleFor !== title; });
  all('[data-step]').forEach((e) => { e.hidden = !parts.includes(e.dataset.step!); });
  nextRow.hidden = !next; if (next) onNext = next;
  $('[data-play]').hidden = !playThen; if (playThen) onPlay = () => play(playThen);
  if (speak) say([line(title)]);
  scrollTo(0, 0); draw();
}
const first = (speak = true) => step('kite.hold', [], null, change, speak);
const change = () => { strong = 0; step('kite.change', ['change'], predict, change); };
const predict = () => step('kite.predict', ['predict'], null, null);
const test = () => { strong = 10; step('kite.predict', [], null, null, false); play(() => { strong = 0; step('kite.saw', [], mine, null); }); };
const mine = () => step('kite.mine', ['change', 'name'], show, mine);
const show = () => { finish(animal, 'kite'); step('kite.show', ['show'], null, show); say([line('kite.show'), line('kite.better')]); };

$('[data-play]').onclick = () => onPlay();
$('[data-next]').onclick = () => onNext();
$('[data-again]').onclick = () => mine();
all('[data-guess]').forEach((b) => { b.onclick = () => { say([line('kite.test')]); test(); }; });

// Every rule is kept on this phone, so the game is still there tomorrow.
const keep = () => { save(animal, (s) => { s.kite = { ...rules }; }); press(); if (!running) { clouds = spread(rules.clouds, 30); stars = spread(rules.goal, 15); draw(); } };
function press() {
  // The name the child chose stands in the sky of their game.
  $('[data-game-name]').textContent = rules.name ? text(`kite.name.${rules.name}`) : '';
  all('[data-shape]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.shape) === rules.shape)));
  all('[data-colour]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.colour) === rules.colour)));
  all('[data-name]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.name) === rules.name)));
}
for (const i of document.querySelectorAll<HTMLInputElement>('[data-rule]')) {
  const k = i.dataset.rule as keyof Rules; i.value = String(rules[k]);
  i.oninput = () => { rules[k] = Number(i.value); keep(); };
}
all('[data-shape]').forEach((b) => { b.onclick = () => { rules.shape = Number(b.dataset.shape); keep(); }; });
all('[data-colour]').forEach((b) => { b.onclick = () => { rules.colour = Number(b.dataset.colour); keep(); }; });
all('[data-name]').forEach((b) => { b.onclick = () => { rules.name = Number(b.dataset.name); keep(); }; });
clouds = spread(rules.clouds, 30).map((k) => ({ ...k, x: k.x - 0.3 })); stars = spread(rules.goal, 15).map((k) => ({ ...k, x: k.x - 0.2 }));
press(); first(false);
