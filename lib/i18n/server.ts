import { notFound } from 'next/navigation';
import { isLocale } from './config';
import type { Locale } from '@/types';

export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}
