import Link from 'next/link';
import { fmt, getDict } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import ContactForm from '@/components/site/ContactForm';
import Sky from '@/components/site/Sky';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Home({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const d = getDict(locale);
  const sp = await searchParams;
  const service = typeof sp.layanan === 'string' ? sp.layanan.slice(0, 120) : '';

  return (
    <section className="page">
      <div className="hero-wrap">
      <div className="hero">
        <h1><span>Altair</span><span>Deneb</span><span className="g">Vega.</span></h1>
        <p className="lead">{d.home.lead}</p>
        <div className="hero-btns">
          <Link className="btn" href={`/${locale}/layanan`}>{d.home.ctaServices}</Link>
          <Link className="btn o" href={`/${locale}/profil`}>{d.home.ctaAbout}</Link>
        </div>
      </div>
      <div className="sky up" role="img" aria-label="Segitiga Musim Panas: Vega, Deneb, Altair"><Sky /></div>
      </div>
      <div className="stars3 grid">
        {([['altair', 'var(--altair)', 'Altair'], ['deneb', 'var(--deneb)', 'Deneb'], ['vega', 'var(--vega)', 'Vega']] as const).map(([k, c, name]) => (
          <div key={k} className="card tilt">
            <div className="dot" style={{ background: c, boxShadow: `0 0 18px ${c}` }} />
            <h3>{name}</h3>
            <p>{d.home[k]}</p>
          </div>
        ))}
      </div>
      <ContactForm dict={d.contact} defaultMessage={service ? fmt(d.svc.prefill, { name: service }) : ''} />
    </section>
  );
}
