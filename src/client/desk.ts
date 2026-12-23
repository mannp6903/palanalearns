// The check desk. Everything stays on this phone until the person shares or copies it.
import { onVoices, voiceFor } from './sound.ts';
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const json = (s: string) => JSON.parse($(s).textContent!);
const words = json('[data-words]') as Record<'copied' | 'need', string>;
const message = (m: string) => { $('[data-message]').textContent = m; };
const day = () => new Date().toLocaleDateString('en-CA');

onVoices(() => { const yes = !!voiceFor('gu'); $('[data-voice="yes"]').hidden = !yes; $('[data-voice="no"]').hidden = yes; });

// The helper's marks are remembered, because opening a link leaves this page.
const KEY = 'palana:desk';
const marks: Record<string, string> = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })();
for (const r of all<HTMLInputElement>('[data-helper] input')) {
  r.checked = marks[r.name] === r.value;
  r.onchange = () => { marks[r.name] = r.value; try { localStorage.setItem(KEY, JSON.stringify(marks)); } catch { /* full */ } };
}
async function give(text: string, share: boolean) {
  const out = $<HTMLTextAreaElement>('[data-out]'); out.hidden = false; out.value = text;
  if (share && navigator.share) { try { await navigator.share({ text }); return; } catch { /* closed: copy instead */ } }
  try { await navigator.clipboard.writeText(text); message(words.copied); } catch { out.focus(); out.select(); }
}
$('[data-send]').onclick = () => give(['palana-links 1', `date ${day()}`, ...Object.entries(marks).map(([id, r]) => `${r} ${id}`)].join('\n'), true);

for (const b of all('[data-tick-all]')) b.onclick = () => b.parentElement!.querySelectorAll<HTMLInputElement>('[data-tick]').forEach((i) => { i.checked = true; });
$('[data-copy]').onclick = () => {
  const who = $<HTMLInputElement>('[data-who]').value.trim(), when = $<HTMLInputElement>('[data-when]').value;
  if (!who || !when) return message(words.need);
  const now = json('[data-now]') as Record<string, Record<string, object>>;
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
    now[part][id] = part === 'facts' ? { confirmedBy: who, confirmedOn: when } : part === 'helplines' ? { calledOn: when } : { approvedBy: who, approvedOn: when, ...value, ...extra };
  }
  give(JSON.stringify(now, null, 2), false);
};
