// My plan. The choices stay on this phone. No name, no school name and no number is asked for.
import { $, choose } from './choose.ts';
import { finish, lastAnimal } from './store.ts';
import { sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';
import { partyTime } from './party-time.ts';

choose({ part: 'plan', words: (s) => [`future.${s}`] });
$('[data-told]').onclick = () => { finish(lastAnimal(), 'plan'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); partyTime(); };
