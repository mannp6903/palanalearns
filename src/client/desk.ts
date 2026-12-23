// The check desk. Everything stays on this phone until the person shares or copies it.
import { isFresh, localDay } from '../lib/link-rules.ts';
import { writeHelperMessage, type HelperMark } from '../lib/helper-result.ts';
import { onVoices, voiceFor } from './sound.ts';
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const json = (s: string) => JSON.parse($(s).textContent!);
const words = json('[data-words]') as Record<'copied' | 'need' | 'needrole' | 'badfile' | 'opened' | 'notopened', string>;
const message = (m: string) => { $('[data-message]').textContent = m; };

onVoices(() => { const yes = !!voiceFor('gu'); $('[data-voice="yes"]').hidden = !yes; $('[data-voice="no"]').hidden = yes; });

// The helper's marks are remembered, because opening a link leaves this page. Each mark keeps its own day:
// a mark from an earlier day is shown with its date and sent with its date, never as if it was made today.
const KEY = 'palana:desk';
type Kept = Record<string, HelperMark>;
const marks: Kept = (() => { try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY) || '{}') as Kept).filter(([, m]) => m.day && m.url && isFresh(m.day, localDay()))); } catch { return {}; } })();
for (const li of all<HTMLElement>('[data-helper]')) {
  const id = li.dataset.helper!, url = li.dataset.url!, seen = li.querySelector<HTMLElement>('[data-marked]')!;
  const show = () => { const m = marks[id]; seen.textContent = m ? `${m.day}: ${m.mark === 'opened' ? words.opened : words.notopened}` : ''; };
  if (marks[id]?.url !== url) delete marks[id];
  for (const r of li.querySelectorAll<HTMLInputElement>('input')) {
    r.checked = marks[id]?.day === localDay() && marks[id].mark === r.value;
    r.onclick = () => { marks[id] = { id, url, mark: r.value as HelperMark['mark'], day: localDay() }; show(); try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch { /* full */ } };
  }
  show();
}
async function give(text: string, share: boolean) {
  const out = $<HTMLTextAreaElement>('[data-out]'); out.hidden = false; out.value = text;
  if (share && navigator.share) { try { await navigator.share({ text }); return; } catch { /* closed: copy instead */ } }
  try { await navigator.clipboard.writeText(text); message(words.copied); } catch { out.focus(); out.select(); }
}
$('[data-send]').onclick = () => give(writeHelperMessage(Object.values(marks)), true);

for (const b of all('[data-tick-all]')) b.onclick = () => b.parentElement!.querySelectorAll<HTMLInputElement>('[data-tick]').forEach((i) => { i.checked = true; });
$('[data-copy]').onclick = () => {
  const who = $<HTMLInputElement>('[data-who]').value.trim(), when = $<HTMLInputElement>('[data-when]').value;
  if (!who || !when) return message(words.need);
  // A safety lesson carries the initials and the work of the teacher or health worker, not of the owner.
  const expert = $<HTMLInputElement>('[data-safety-who]').value.trim(), role = document.querySelector<HTMLInputElement>('[name=role]:checked')?.value;
  if (document.querySelector('[data-tick=safety]:checked') && (!expert || !role)) return message(words.needrole);
  // The newest file from GitHub is the start, so nothing that was approved or taken away in the meantime gets lost.
  let now: Record<string, Record<string, object>>;
  try {
    now = JSON.parse($<HTMLTextAreaElement>('[data-paste]').value);
    if (!['links', 'lines', 'safety', 'recordings', 'facts', 'helplines'].every((p) => typeof now[p] === 'object' && now[p] !== null)) throw new Error();
  } catch { return message(words.badfile); }
  for (const i of all<HTMLInputElement>('[data-tick]')) {
    if (!i.checked) continue;
    const part = i.dataset.tick!, id = i.dataset.id!, value = JSON.parse(i.dataset.value!);
    const extra: Record<string, unknown> = {};
    if (part === 'links') {
      const watched = all<HTMLInputElement>(`[data-watched="${id}"]`);
      const seen = watched.filter((w) => w.checked);
      if (seen.length) extra.watchedOn = when;
      const videos = seen.map((w) => w.dataset.video).filter(Boolean);
      if (videos.length) extra.watchedVideos = videos;
    }
    now[part][id] = part === 'facts' ? { confirmedBy: who, confirmedOn: when } : part === 'helplines' ? { calledOn: when } : part === 'safety' ? { approvedBy: expert, approvedOn: when, role, ...value } : { approvedBy: who, approvedOn: when, ...value, ...extra };
  }
  give(JSON.stringify(now, null, 2), false);
};
