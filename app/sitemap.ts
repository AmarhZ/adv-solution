import type { MetadataRoute } from 'next';
import { getPublications, getServices } from '@/lib/queries';
import { locales } from '@/lib/i18n/config';

export const dynamic = 'force-dynamic';
const site = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ['', '/profil', '/informasi', '/layanan', '/publikasi'];
  const [services, pubs] = await Promise.all([
    getServices().catch(() => []),
    getPublications({ q: '', category: '', page: 1, pageSize: 100 }).catch(() => ({ items: [] })),
  ]);
  paths.push(...services.map((s) => `/layanan/${s.id}`), ...pubs.items.map((p) => `/publikasi/${p.id}`));
  return locales.flatMap((l) => paths.map((p) => ({
    url: `${site}/${l}${p}`,
    alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${site}/${x}${p}`])) },
  })));
}
