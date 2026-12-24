// Tells the phone the name and the picture when somebody puts the site on the home screen.
import { asset, MODE, t } from '../lib/site.ts';
const name = t('gu', 'site.name') + (MODE === 'test' ? ' (TEST)' : '');
const icon = (file: string, sizes: string, purpose: string) => ({ src: asset(`icons/${file}`), sizes, type: 'image/png', purpose });
export const GET = () => new Response(JSON.stringify({
  id: asset(''), start_url: asset(''), scope: asset(''), name, short_name: name, description: t('gu', 'site.about'), lang: 'gu', dir: 'ltr',
  display: 'standalone', background_color: '#DDF1FB', theme_color: '#DDF1FB',
  icons: [icon('192.png', '192x192', 'any'), icon('512.png', '512x512', 'any'), icon('round-512.png', '512x512', 'maskable')],
}));
