// A one-minute film: choose a topic and three lines. The film itself is made with the phone's own camera, by an adult and the child.
import { $, choose } from './choose.ts';
import { finish, lastAnimal } from './store.ts';
import { sayKeys, text } from './sound.ts';
import { maybeRest } from './day.ts';

choose({ part: 'film', words: (s) => [`film.${s}`] });
$('[data-told]').onclick = () => { finish(lastAnimal(), 'film'); $('[data-note]').textContent = text('yes.1'); sayKeys('yes.1'); maybeRest(15); };
