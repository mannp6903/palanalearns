// Parents page: put the kite on the phone's screen, and see if the lessons are saved on this phone.
import { keeper, save } from './keep.ts';
import type { Message, State } from './sw.ts';
const all = (s: string) => document.querySelectorAll<HTMLElement>(s);
const show = (attr: string, name: string) => { for (const e of all(`[${attr}]`)) e.hidden = e.getAttribute(attr) !== name; };

// Three ways: the kite is there already, the browser can do it with one tap, or the three steps by hand.
type Offer = Event & { prompt(): Promise<unknown> };
let offer: Offer | undefined;
const put = (name: 'there' | 'button' | 'steps') => show('data-put', name);
put(matchMedia('(display-mode: standalone)').matches ? 'there' : 'steps');
addEventListener('beforeinstallprompt', (e) => { offer = e as Offer; put('button'); });
addEventListener('appinstalled', () => put('there'));
document.querySelector('[data-put-now]')!.addEventListener('click', async () => { await offer?.prompt(); offer = undefined; if (!matchMedia('(display-mode: standalone)').matches) put('steps'); });

const saved = (name: 'busy' | 'little' | 'saved' | 'voices' | 'none') => show('data-saved', name);
const saver = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
async function look(times = 0) {
  if (times % 15 === 14) save(); // it may have stopped, for example when the signal was gone for a moment
  const sw = await keeper();
  if (!sw) return saved('none');
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = (e: MessageEvent<State>) => {
    const { have, all: of, sound, full } = e.data;
    const ready = of > 0 && have >= of;
    saved(ready ? (!sound ? 'saved' : full ? 'none' : 'voices') : full ? 'none' : saver() ? 'little' : 'busy');
    if (!ready || sound) setTimeout(look, 2000, times + 1);
  };
  sw.postMessage({ ask: true } satisfies Message, [port2]);
}
look();
