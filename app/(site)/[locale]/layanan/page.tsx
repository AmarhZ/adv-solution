import type { Metadata } from 'next';
import Link from 'next/link';
import { SERVICE_CSS } from '@/lib/constants';
import { getDict, pick } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import { getServices } from '@/lib/queries';
import Breadcrumb from '@/components/site/Breadcrumb';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getDict(await resolveLocale(params)).svc.title };
}

export default async function LayananPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const d = getDict(locale);
  const services = await getServices();
  const base = `/${locale}`;

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: base }, { label: d.svc.title }]} />
      <section className="page">
        <h2>{d.svc.title}</h2>
        <p className="sub">{d.svc.sub}</p>
        <div className="grid">
          {services.length === 0 && <p className="sub">{d.svc.empty}</p>}
          {services.map((s) => {
            const color = SERVICE_CSS[s.color];
            const price = pick(s, 'priceNote', locale);
            return (
              <Link key={s.id} href={`${base}/layanan/${s.id}`} className="card tilt pc">
                <div className={`cv${s.hasCover ? '' : ' ph'}`}>
                  {s.hasCover
                    ? <img src={`/api/sampul?t=layanan&id=${s.id}&v=${s.version}`} loading="lazy" alt="" />
                    : <span className="orb" style={{ background: color, boxShadow: `0 0 44px ${color}` }} />}
                </div>
                <div className="pb">
                  <h3>{pick(s, 'title', locale)}</h3>
                  <p>{pick(s, 'description', locale)}</p>
                  {price && <p className="pr">{price}</p>}
                  <span className="more">{d.svc.details}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
