// Sound order: our recording, else the phone's voice in the same language, else no speaker button.
// A voice of one language never reads the other. Nothing plays before a tap or swipe.
export type Sound = [key: string, text: string, voice: 'gu' | 'en', file: string];

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices: SpeechSynthesisVoice[] = [];
let turn = 0;
let player: HTMLAudioElement | null = null;
const listeners: (() => void)[] = [];

const langOf = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
export function voiceFor(lang: 'gu' | 'en'): SpeechSynthesisVoice | undefined {
  if (lang === 'gu') return voices.find((v) => langOf(v).startsWith('gu'));
  return voices.find((v) => langOf(v) === 'en-in') ?? voices.find((v) => langOf(v).startsWith('en'));
}
/** Without internet only the recordings that are saved on this phone can play. Null: there is internet, so all of them can. */
let here: Set<string> | null = null;
export const canSay = (list: Sound[]) => list.length > 0 && list.every(([, , voice, file]) => (file && (!here || here.has(file))) || voiceFor(voice));
async function lookHere(then: () => void) {
  here = navigator.onLine ? null : new Set(); then();
  if (!here || !('caches' in window)) return;
  const mine = `palana:${document.documentElement.dataset.base}:`, found = new Set<string>();
  try { for (const n of await caches.keys()) if (n.startsWith(mine)) for (const r of await (await caches.open(n)).keys()) { const p = new URL(r.url).pathname; if (p.includes('/audio/')) found.add(p); } } catch { /* the phone cannot save */ }
  if (found.size && !navigator.onLine) { here = found; then(); }
}

function one([key, text, voice, file]: Sound): Promise<void> {
  return new Promise((done) => {
    // Without internet a recording may not be on the phone yet. Then the phone's own voice says it, if it has one.
    if (file) {
      const mine = turn, a = player = new Audio(file);
      let once = false;
      const phone = () => { if (once) return; once = true; if (mine === turn) one([key, text, voice, '']).then(done); else done(); };
      a.onended = () => done(); a.onerror = phone;
      a.play().catch(phone);
      return;
    }
    const v = voiceFor(voice);
    if (!synth || !v) return done();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.85;
    u.onend = u.onerror = () => done();
    // Some phones forget to say that they finished.
    setTimeout(done, 1500 + text.length * 180);
    synth.speak(u);
  });
}
export function stop() { turn++; synth?.cancel(); player?.pause(); player = null; }
export async function say(list: Sound[], each?: (i: number) => void): Promise<void> {
  stop();
  const mine = turn;
  for (let i = 0; i < list.length; i++) {
    if (mine !== turn) return;
    if (!canSay([list[i]])) continue;
    each?.(i);
    await one(list[i]);
  }
}

const bankEl = document.getElementById('bank');
const bank = new Map<string, Sound>((JSON.parse(bankEl?.textContent || '[]') as Sound[]).map((s) => [s[0], s]));
/** Sounds and words that belong to this page, by key. */
export const line = (key: string): Sound => bank.get(key) ?? [key, '', 'gu', ''];
export const text = (key: string) => line(key)[1];
export const sayKeys = (...keys: string[]) => say(keys.map(line));

export const read = (el: Element, name = 'say'): Sound[] => JSON.parse(el.getAttribute(`data-${name}`) || '[]');
/** Runs now, and again when the phone has loaded its voices. */
export function onVoices(fn: () => void) { listeners.push(fn); fn(); }
export function startSound() {
  const refresh = () => {
    voices = synth?.getVoices() ?? [];
    for (const b of document.querySelectorAll<HTMLElement>('[data-say]')) b.hidden = !canSay(read(b));
    listeners.forEach((f) => f());
  };
  lookHere(refresh);
  for (const e of ['online', 'offline']) addEventListener(e, () => lookHere(refresh));
  synth?.addEventListener?.('voiceschanged', refresh);
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest?.<HTMLElement>('[data-say]');
    if (!b) return;
    document.querySelectorAll('.say.on').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    say(read(b)).finally(() => b.classList.remove('on'));
  });
  addEventListener('pagehide', stop);
}
