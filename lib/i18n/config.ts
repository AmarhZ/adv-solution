import type { Locale } from '@/types';

export const locales: readonly Locale[] = ['id', 'en'];
export const defaultLocale: Locale = 'id';
export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const isLocale = (v: unknown): v is Locale => v === 'id' || v === 'en';
