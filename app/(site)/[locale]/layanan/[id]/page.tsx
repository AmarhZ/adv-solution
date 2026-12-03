import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SERVICE_CSS } from '@/lib/constants';
import { fmt, getDict, lines, pick } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import { getService, getServices } from '@/lib/queries';
import ArticleBody from '@/components/site/ArticleBody';
import Breadcrumb from '@/components/site/Breadcrumb';

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const TABS = ['ringkasan', 'fitur', 'alur'] as const;
type Tab = (typeof TABS)[number];

async function load(params: Props['params']) {
  const locale = await resolveLocale(params);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const service = await getService(id);
  if (!service) notFound();
  return { locale, service };
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale, service } = await load(params);
  return { title: pick(service, 'title', locale), description: pick(service, 'description', locale) };
}

export default async function ServiceDetail({ params, searchParams }: Props) {
  const { locale, service: s } = await load(params);
  const d = getDict(locale);
  const base = `/${locale}`;
  const color = SERVICE_CSS[s.color];

  const features = lines(pick(s, 'features', locale));
  const steps = lines(pick(s, 'steps', locale));
  const body = pick(s, 'body', locale);
  const price = pick(s, 'priceNote', locale);
  const duration = pick(s, 'duration', locale);
  const title = pick(s, 'title', locale);

  const available: { key: Tab; label: string }[] = [
    ...(body ? [{ key: 'ringkasan' as const, label: d.svc.tabOverview }] : []),
    ...(features.length ? [{ key: 'fitur' as const, label: d.svc.tabFeatures }] : []),
    ...(steps.length ? [{ key: 'alur' as const, label: d.svc.tabWorkflow }] : []),
  ];
  const requested = (await searchParams).tab;
  const tab = available.find((t) => t.key === requested)?.key ?? available[0]?.key;

  const stats = [
    [d.svc.price, price], [d.svc.estimate, duration],
    [d.svc.features, features.length ? fmt(d.svc.nFeatures, { n: features.length }) : ''],
    [d.svc.stages, steps.length ? fmt(d.svc.nSteps, { n: steps.length }) : ''],
  ].filter(([, v]) => v);

  const others = (await getServices()).filter((x) => x.id !== s.id);

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: base }, { label: d.svc.title, href: `${base}/layanan` }, { label: title }]} />
      <section className="page">
        <Link className="back" href={`${base}/layanan`}>{d.svc.back}</Link>
        <div className="lh">
          <span className="sdot" style={{ background: color, boxShadow: `0 0 28px ${color}` }} />
          <div><h2>{title}</h2><p className="sub" style={{ margin: 0 }}>{pick(s, 'description', locale)}</p></div>
        </div>
        {s.hasCover && <div className="cvh"><img src={`/api/sampul?t=layanan&id=${s.id}&v=${s.version}`} alt="" /></div>}
        {stats.length > 0 && <div className="stt">{stats.map(([k, v]) => <div key={k} className="card"><small>{k}</small><b>{v}</b></div>)}</div>}

        {available.length > 0 && (
          <>
            <div className="chips" role="group" aria-label={d.svc.tabsLabel}>
              {available.map((t) => <Link key={t.key} href={`?tab=${t.key}`} scroll={false} aria-current={tab === t.key}>{t.label}</Link>)}
            </div>
            <div className="ldb art">
              {tab === 'ringkasan' && <ArticleBody text={body} />}
              {tab === 'fitur' && <ul className="chk">{features.map((f) => <li key={f}>{f}</li>)}</ul>}
              {tab === 'alur' && <ol className="stp">{steps.map((st, i) => <li key={st}><b>{i + 1}</b><span>{st}</span></li>)}</ol>}
            </div>
          </>
        )}

        <div className="card cta">
          <div><h3>{d.svc.ctaTitle}</h3><p>{d.svc.ctaText}</p></div>
          <Link className="btn" href={`${base}?layanan=${encodeURIComponent(title)}#kontak`}>{d.svc.ctaBtn}</Link>
        </div>

        {others.length > 0 && (
          <>
            <h3 className="grp">{d.svc.others}</h3>
            <div className="grid">{others.map((x) => <Link key={x.id} className="card tilt" href={`${base}/layanan/${x.id}`}><h3>{pick(x, 'title', locale)}</h3><p>{pick(x, 'description', locale)}</p></Link>)}</div>
          </>
        )}
      </section>
    </>
  );
}
