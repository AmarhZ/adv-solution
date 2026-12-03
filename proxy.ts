import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, isLocale, locales, LOCALE_COOKIE } from '@/lib/i18n/config';

/** Arahkan jalur tanpa awalan bahasa ke /id atau /en (sesuai cookie pilihan pengunjung). */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return NextResponse.next();
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  const url = req.nextUrl.clone();
  url.pathname = `/${isLocale(saved) ? saved : defaultLocale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/((?!api|_next|admin|.*\\..*).*)'] };
