// One video at a time, only after a tap. When it ends, the player goes away at once,
// so the child never sees suggested videos and the next one never starts by itself.
import { nextStep } from '../lib/path.ts';
import { lastAnimal, load } from './store.ts';
import { stepAddress } from './steps.ts';
import { sayKeys, stop } from './sound.ts';
import { showLinks } from './links.ts';

const YT = 'https://www.youtube-nocookie.com';
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const [before, screen, after, holder] = [$('[data-before]'), $('[data-screen]'), $('[data-after]'), $('[data-frame]')];
let frame: HTMLIFrameElement | null = null;
let ask = 0;
let index: number | null = null;
let wanted = '';

function close(done: boolean) {
  if (!frame) return;
  clearInterval(ask); frame.remove(); frame = null; index = null;
  screen.hidden = true; after.hidden = !done; before.hidden = done;
  if (done) sayKeys('video.done');
  showLinks();
}
function open(address: string) {
  stop();
  const url = new URL(address);
  wanted = /^[\w-]{11}$/.exec(url.pathname.split('/').pop()!)?.[0] ?? '';
  for (const [k, v] of Object.entries({ rel: '0', playsinline: '1', enablejsapi: '1', iv_load_policy: '3', disablekb: '1', origin: location.origin })) url.searchParams.set(k, v);
  frame = document.createElement('iframe');
  // It cannot open new windows or move our page. YouTube needs to know which site asks, or it refuses to play.
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'encrypted-media; fullscreen';
  frame.allowFullscreen = true;
  frame.title = document.querySelector('h1')!.textContent!;
  frame.src = url.href;
  before.hidden = true; after.hidden = true; screen.hidden = false;
  holder.replaceChildren(frame);
  // Asks the player to tell us what it is doing. Repeated, because the player needs time to start.
  const hello = () => frame?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT);
  frame.onload = hello; ask = window.setInterval(hello, 1000);
}
addEventListener('message', (e) => {
  if (!frame || e.origin !== YT || e.source !== frame.contentWindow) return;
  let m: { event?: string; info?: unknown };
  try { m = JSON.parse(e.data); } catch { return; }
  const info = m.info as { playerState?: number; currentTime?: number; duration?: number; playlistIndex?: number; videoData?: { video_id?: string } } | number | undefined;
  if (m.event === 'onStateChange' && info === 0) return close(true);
  if (typeof info !== 'object' || info === null) return;
  if (info.playerState === 0) return close(true);
  if (typeof info.playlistIndex === 'number') { if (index !== null && info.playlistIndex !== index) return close(true); index = info.playlistIndex; }
  // The child tapped a suggested video inside the player. Nobody watched that one, so it does not play here.
  if (wanted && info.videoData?.video_id && info.videoData.video_id !== wanted) return close(true);
  // Half a second before the end, so the wall of suggested videos never appears.
  if (info.duration && info.currentTime && info.currentTime > 1 && info.duration - info.currentTime < 0.6) close(true);
});
document.querySelectorAll<HTMLElement>('[data-video]').forEach((b) => b.addEventListener('click', () => open(b.dataset.video!)));
document.addEventListener('palana:stop-video', () => close(false));
$('[data-shut]').addEventListener('click', () => close(false));
if (lastAnimal()) $<HTMLAnchorElement>('[data-next-step]').href = stepAddress(nextStep(load(lastAnimal())));
