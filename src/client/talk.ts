// My two-minute English talk. No microphone: the child speaks, a kite shows the time. Kept only on this phone.
import { finish, lastAnimal } from './store.ts';
import { sayKeys, stop, text } from './sound.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';
import { $, choose } from './choose.ts';

/** Tests use a shorter talk: ?t=300 is 300 milliseconds. */
const time = Number(new URLSearchParams(location.search).get('t')) || 120_000;
choose({ part: 'talk', words: (s) => [s === 'talk' ? 'talk.ready' : `talk.${s}`] });

$('[data-start]').onclick = () => {
  stop(); $('[data-start-row]').hidden = true; $('[data-moves]').hidden = true; $('[data-timer]').hidden = false; $('.lines').scrollIntoView({ block: 'start' });
  const from = Date.now();
  const tick = setInterval(() => {
    const part = Math.min(1, (Date.now() - from) / time);
    $('[data-rise]').style.setProperty('--up', String(part));
    if (part < 1) return;
    clearInterval(tick); $('[data-timer]').hidden = true; $('[data-after]').hidden = false; $('[data-moves]').hidden = false; sayKeys('talk.done', 'talk.family');
  }, 200);
};
$('[data-said-it]').onclick = () => { finish(lastAnimal(), 'talk'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); partyTime(); };
