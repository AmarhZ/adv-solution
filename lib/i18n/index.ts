import type { Locale } from '@/types';

export { locales, defaultLocale, isLocale, LOCALE_COOKIE } from './config';
export { getDict, fmt, type Dict } from './dictionaries';

/** Pilih versi bahasa dari kolom `xxx` / `xxxEn`; jika versi Inggris kosong, pakai Indonesia. */
export function pick<T extends object>(o: T, key: string, locale: Locale): string {
  const rec = o as Record<string, unknown>;
  const en = rec[`${key}En`];
  const base = rec[key];
  return locale === 'en' && typeof en === 'string' && en ? en : typeof base === 'string' ? base : '';
}

export const formatDate = (iso: string, locale: Locale): string =>
  new Date(iso).toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export const lines = (t: string): string[] => t.split(/\n+/).map((x) => x.trim()).filter(Boolean);
