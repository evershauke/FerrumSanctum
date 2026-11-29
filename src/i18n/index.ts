import { de } from './de';
import { en } from './en';

export type Key = keyof typeof de;
export type Lang = 'de' | 'en';
export const LANGS: readonly Lang[] = ['de', 'en'];

const DICT: Record<Lang, Record<Key, string>> = { de, en };
let cur: Record<Key, string> = de;
/** Current language; compare against a cached copy to notice a switch. */
export let lang: Lang = 'de';

export function setLang(l: Lang): void {
  lang = l;
  cur = DICT[l];
}

/** Default language from the browser: German for de-*, otherwise English. */
export const browserLang = (): Lang => (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en');

export const t = (k: Key): string => cur[k];
/** Text keys stored as plain strings in data (boss names, banners …); unknown keys come back unchanged. */
export const tk = (k: string): string => (cur as Record<string, string>)[k] ?? k;
/** Fills {0}, {1} … Allocates: call when the text changes, not every frame. */
export const tf = (k: Key, ...a: (string | number)[]): string => cur[k].replace(/\{(\d)\}/g, (_, i: string) => String(a[+i]));
