// Our own pictures, as text, so they can be placed straight in a page. All are in src/art and drawn by us.
const art = import.meta.glob<string>('../art/*.svg', { query: '?raw', import: 'default', eager: true });
export function rawArt(name: string): string {
  const raw = art[`../art/${name}.svg`];
  if (!raw) throw new Error(`No picture called ${name}`);
  return raw.trim();
}
/** Only what is inside the picture. */
export const drawing = (name: string) => rawArt(name).replace(/^<svg[^>]*>|<\/svg>$/g, '');
