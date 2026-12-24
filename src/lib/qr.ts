// The square code on the poster, drawn while the site is built. No phone ever loads the QR library.
import encodeQR from 'qr';
/** One path of small squares, with the empty edge that phone cameras need. A quarter of it may be dirty or torn and it still works. */
export function qrPath(text: string): { path: string; size: number } {
  const rows = encodeQR(text, 'raw', { ecc: 'quartile', border: 4 });
  // Squares that touch are drawn as one bar, so no thin white lines appear when it is printed.
  const path = rows.flatMap((row, y) => [...row.map((on) => (on ? '1' : '0')).join('').matchAll(/1+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('');
  return { path, size: rows.length };
}
