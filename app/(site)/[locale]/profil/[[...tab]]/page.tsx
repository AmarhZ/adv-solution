import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PROFIL_TABS, type ProfilTab } from '@/lib/constants';
import { getDict } from '@/lib/i18n';
import { resolveLocale } from '@/lib/i18n/server';
import Breadcrumb from '@/components/site/Breadcrumb';

type Props = { params: Promise<{ locale: string; tab?: string[] }> };

const parseTab = (tab?: string[]): ProfilTab | null => {
  if (!tab?.length) return 'perusahaan';
  return tab.length === 1 && (PROFIL_TABS as readonly string[]).includes(tab[0]) ? (tab[0] as ProfilTab) : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const tab = parseTab((await params).tab);
  const d = getDict(locale);
  return { title: tab ? d.profil.tabs[tab] : d.profil.title };
}

export default async function ProfilPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const tab = parseTab((await params).tab);
  if (!tab) notFound();
  const d = getDict(locale);
  const p = d.profil;
  const base = `/${locale}`;

  return (
    <>
      <Breadcrumb label={d.nav.breadcrumb} items={[{ label: d.nav.home, href: base }, { label: p.title, href: `${base}/profil` }, { label: d.sub.profil[tab] }]} />
      <section className="page">
        <h2>{p.title}</h2>
        <p className="sub">{p.sub}</p>
        <div className="tabs">
          {PROFIL_TABS.map((k) => <Link key={k} href={`${base}/profil/${k}`} aria-current={tab === k ? 'page' : undefined}>{p.tabs[k]}</Link>)}
        </div>

        {tab === 'perusahaan' && <div className="card"><h3>{p.aboutTitle}</h3><p>{p.about}</p></div>}

        {tab === 'visi' && (
          <div className="grid">
            <div className="card tilt"><h3>{p.visionTitle}</h3><p>{p.vision}</p></div>
            <div className="card tilt"><h3>{p.missionTitle}</h3><ul>{p.missions.map((m) => <li key={m}>{m}</li>)}</ul></div>
          </div>
        )}

        {tab === 'struktur' && (
          <div className="org">
            <div className="node"><b>{p.roles.ceo}</b><small>{p.namePh}</small></div>
            <div className="row">{(['tech', 'design', 'service'] as const).map((k) => <div key={k} className="node"><b>{p.roles[k]}</b><small>{p.namePh}</small></div>)}</div>
            <div className="row">{(['dev', 'creative', 'support'] as const).map((k) => <div key={k} className="node"><b>{p.roles[k]}</b></div>)}</div>
          </div>
        )}

        {tab === 'tupoksi' && (
          <div className="grid">{(['tech', 'design', 'service'] as const).map((k) => <div key={k} className="card tilt"><h3>{p.duties[k].t}</h3><p>{p.duties[k].d}</p></div>)}</div>
        )}
      </section>
    </>
  );
}
