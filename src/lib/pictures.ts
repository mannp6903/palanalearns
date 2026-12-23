// Addresses of our own pictures, for pages where the phone puts pictures together itself.
const files = import.meta.glob<string>('../art/*.svg', { query: '?url&no-inline', import: 'default', eager: true });
export const pictureUrl = (name: string): string => {
  const url = files[`../art/${name}.svg`];
  if (!url) throw new Error(`No picture called ${name}`);
  return url;
};
