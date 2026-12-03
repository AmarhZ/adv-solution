import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate, getDict, pick } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import { getPublication } from '@/lib/queries';
import ArticleBody from '@/components/site/ArticleBody';
import Breadcrumb from '@/components/site/Breadcrumb';

type Props = { params: Promise<{ locale: string; id: string }> };

async function load(params: Props['params']) {
  const locale = await resolveLocale(params);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const pub = await getPublication(id);
  if (!pub) notFound();
  return { locale, pub };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, pub } = await load(params);
  const text = pick(pub, 'body', locale).replace(/^## /gm, '').replace(/\s+/g, ' ').slice(0, 160);
  return { title: pick(pub, 'title', locale), description: text || undefined, openGraph: { type: 'article', title: pick(pub, 'title', locale) } };
}

export default async function ArticlePage({ params }: Props) {
  const { locale, pub } = await load(params);
  const d = getDict(locale);
  const base = `/${locale}`;
  const title = pick(pub, 'title', locale);
  const body = pick(pub, 'body', locale);
  const idOnly = locale === 'en' && !pub.bodyEn && pub.body;

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: base }, { label: d.pub.title, href: `${base}/publikasi` }, { label: title }]} />
      <article className="page art">
        <Link className="back" href={`${base}/publikasi`}>{d.pub.back}</Link>
        <div style={{ marginTop: 26 }}><span className="tag">{d.pub.cats[pub.category] ?? pub.category}</span><span className="date">{formatDate(pub.createdAt, locale)}</span></div>
        <h2>{title}</h2>
        {pub.hasCover && <div className="cvh"><img src={`/api/sampul?id=${pub.id}&v=${pub.version}`} alt="" /></div>}
        {idOnly && <p className="sub" style={{ fontSize: '.9rem', margin: '14px 0 0' }}>{d.pub.idOnly}</p>}
        <div style={{ marginTop: 22 }}>{body ? <ArticleBody text={body} /> : <p>{d.pub.noBody}</p>}</div>
      </article>
    </>
  );
}
