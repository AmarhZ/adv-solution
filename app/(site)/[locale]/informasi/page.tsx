import type { Metadata } from 'next';
import Link from 'next/link';
import { INFO_ANCHORS } from '@/lib/constants';
import { formatDate, fmt, getDict, pick } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import { getInfo } from '@/lib/queries';
import { INFO_CATEGORIES } from '@/types';
import Breadcrumb from '@/components/site/Breadcrumb';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getDict(await resolveLocale(params)).info.title };
}

export default async function InformasiPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const d = getDict(locale);
  const items = await getInfo();
  const base = `/${locale}`;

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: base }, { label: d.info.title }]} />
      <section className="page">
        <h2>{d.info.title}</h2>
        <p className="sub">{d.info.sub}</p>
        {items.length === 0 && <p className="sub">{d.info.empty}</p>}
        {INFO_CATEGORIES.map((cat) => {
          const group = items.filter((i) => i.category === cat);
          if (!group.length) return null;
          return (
            <div key={cat}>
              <h3 className="grp" id={INFO_ANCHORS[cat]}>{d.info.groups[cat] ?? cat}</h3>
              <div className="grid">
                {group.map((i) => (
                  <div key={i.id} className="card tilt">
                    <h3>{pick(i, 'title', locale)}</h3>
                    <p>{pick(i, 'description', locale)}</p>
                    {i.url && <a className="more" href={i.url} target="_blank" rel="noopener noreferrer">{d.info.open}</a>}
                    <small className="date" style={{ display: 'block', margin: '10px 0 0' }}>{fmt(d.info.updated, { date: formatDate(i.updatedAt, locale) })}</small>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="card" id="permohonan" style={{ marginTop: 40 }}>
          <h3>{d.info.requestTitle}</h3>
          <p>{d.info.requestText}</p>
          <Link className="btn" style={{ marginTop: 16 }} href={`${base}#kontak`}>{d.info.requestCta}</Link>
        </div>
      </section>
    </>
  );
}
