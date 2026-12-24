// The list of what a phone saves, so that our pages open without internet (SPEC section 18).
// Used by the build (scripts/offline-list.ts) and by the service worker (src/client/sw.ts).
/** The mark is the fingerprint of the file. The size is what is sent to the phone, in bytes. */
export type Entry = [mark: string, size: number];
/**
 * shared: pictures and code. gu and en: our pages. sound: recordings, a little every day, because they are many.
 * use: the 3D village, saved only on a phone that has used it.
 */
export type SavedList = Record<'shared' | 'gu' | 'en' | 'sound' | 'use', Record<string, Entry>>;
export const isPage = (path: string) => path === '' || path.endsWith('/');
/** The dates in a page change with every weekly check, the lesson does not. Without them, nobody has to load it again. */
export const withoutDates = (html: string) => html.replace(/ data-(?:built|opened)="[^"]*"/g, '');
export const MARK_LENGTH = 12;
