import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { PAGE_SIZE } from '@/lib/constants';
import { formatDate, fmt, getDict, pick } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import { getPublications } from '@/lib/queries';
import { PUB_CATEGORIES } from '@/types';
import Breadcrumb from '@/components/site/Breadcrumb';
import Highlight from '@/components/site/Highlight';
import Pager from '@/components/site/Pager';
import PubSearch from '@/components/site/PubSearch';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  return { title: getDict(await resolveLocale(params)).pub.title };
}

export default async function PublikasiPage({ params, searchParams }: Props) {
  const locale = await resolveLocale(params);
  const d = getDict(locale);
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const k = (PUB_CATEGORIES as readonly string[]).includes(one(sp.k)) ? one(sp.k) : '';
  const page = Math.max(1, parseInt(one(sp.page), 10) || 1);
  const base = `/${locale}/publikasi`;

  const href = (opts: { k?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    const cat = opts.k ?? k;
    if (cat) p.set('k', cat);
    if (opts.page && opts.page > 1) p.set('page', String(opts.page));
    return `${base}${p.size ? `?${p}` : ''}`;
  };

  const { items, total, counts } = await getPublications({ q, category: k, page, pageSize: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > pages) redirect(href({ page: pages }));

  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(total, page * PAGE_SIZE);
  const filtered = Boolean(q || k);
  const summary = (filtered ? fmt(d.pub.countOf, { n: total, m: all }) : fmt(d.pub.count, { n: all })) + (pages > 1 ? ` · ${fmt(d.pub.showing, { a: from, b: to })}` : '');

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: `/${locale}` }, { label: d.pub.title, href: k ? base : undefined }, ...(k ? [{ label: d.pub.cats[k] }] : [])]} />
      <section className="page">
        <h2>{d.pub.title}</h2>
        <p className="sub">{d.pub.sub}</p>
        <div className="bar">
          <PubSearch placeholder={d.pub.searchPh} label={d.pub.searchLabel} clear={d.pub.clear} initial={q} />
          <div className="chips" role="group" aria-label={d.pub.filter}>
            {['', ...PUB_CATEGORIES].map((c) => (
              <Link key={c || 'all'} href={href({ k: c })} aria-current={k === c} scroll={false}>
                {c ? d.pub.cats[c] : d.pub.all}<small>{c ? counts[c] ?? 0 : all}</small>
              </Link>
            ))}
          </div>
        </div>
        <p className="msg" id="rc" role="status" aria-live="polite">{summary}</p>

        <div className="grid">
          {items.length === 0 && (
            <div>
              <p className="sub">{filtered ? d.pub.noMatch : d.pub.empty}</p>
              {filtered && <Link className="btn o" href={base}>{d.pub.reset}</Link>}
            </div>
          )}
          {items.map((p) => (
            <Link key={p.id} href={`${base}/${p.id}`} className="card tilt pc">
              <div className={`cv${p.hasCover ? '' : ' ph'}`}>
                {p.hasCover
                  ? <img src={`/api/sampul?id=${p.id}&v=${p.version}`} loading="lazy" alt="" />
                  : <svg viewBox="0 0 26 26" width="46" height="46" aria-hidden="true"><path d="M13 3 4 21h18z" fill="none" stroke="#8fc2ff" strokeOpacity=".6" strokeWidth="1" /><circle cx="13" cy="3" r="2" fill="#c9a8ff" /><circle cx="4" cy="21" r="2" fill="#8fc2ff" /><circle cx="22" cy="21" r="2" fill="#ffc978" /></svg>}
              </div>
              <div className="pb">
                <span className="tag">{d.pub.cats[p.category] ?? p.category}</span><span className="date">{formatDate(p.createdAt, locale)}</span>
                <h3 style={{ marginTop: 12 }}><Highlight text={pick(p, 'title', locale)} query={q} /></h3>
                <p>{pick(p, 'excerpt', locale).replace(/^## /gm, '').replace(/\s+/g, ' ').trim() || d.pub.noSummary}</p>
                <span className="more">{d.pub.readMore}</span>
              </div>
            </Link>
          ))}
        </div>
        <Pager page={page} pages={pages} href={(n) => href({ page: n })} label={d.pub.pagesLabel} prev={d.pub.prev} next={d.pub.next} pageLabel={d.pub.page} />
      </section>
    </>
  );
}
