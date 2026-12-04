import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import '../../globals.css';
import { figtree, syne } from '@/lib/fonts';
import { getDict, isLocale, pick } from '@/lib/i18n';
import { getServices, getSettings } from '@/lib/queries';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import A11yPanel from '@/components/site/A11yPanel';
import Effects from '@/components/site/Effects';

export const dynamic = 'force-dynamic';

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: d.meta.title, template: '%s | ADV Solution' },
    description: d.meta.description,
    alternates: { languages: { id: '/id', en: '/en' } },
    openGraph: { title: d.meta.title, description: d.meta.description, siteName: 'ADV Solution', locale: locale === 'en' ? 'en_US' : 'id_ID', type: 'website' },
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const [settings, services] = await Promise.all([getSettings(), getServices().catch(() => [])]);

  return (
    <html lang={locale} className={`${syne.variable} ${figtree.variable}`}>
      <body>
        <a className="skip" href="#konten">{dict.nav.skip}</a>
        <div className="orbs" aria-hidden="true"><i /><i /></div>
        <Header locale={locale} nav={dict.nav} sub={dict.sub} services={services.map((s) => ({ id: s.id, label: pick(s, 'title', locale) }))} />
        <main id="konten">{children}</main>
        <Footer locale={locale} dict={dict.footer} nav={dict.nav} settings={settings} />
        <A11yPanel dict={dict.a11y} locale={locale} />
        <Effects />
      </body>
    </html>
  );
}
