'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fmt, type Dict } from '@/lib/i18n';
import type { Locale } from '@/types';

interface SubLink { href: string; label: string }
interface MenuItem { key: string; href: string; label: string; sub?: SubLink[] }

interface Props {
  locale: Locale;
  nav: Dict['nav'];
  sub: Dict['sub'];
  services: { id: number; label: string }[];
}

export default function Header({ locale, nav, sub, services }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState<string | null>(null);
  const base = `/${locale}`;

  const menu: MenuItem[] = [
    { key: 'beranda', href: base, label: nav.home },
    { key: 'profil', href: `${base}/profil`, label: nav.profil, sub: (['perusahaan', 'visi', 'struktur', 'tupoksi'] as const).map((k) => ({ href: `${base}/profil/${k}`, label: sub.profil[k] })) },
    { key: 'informasi', href: `${base}/informasi`, label: nav.informasi, sub: [
      { href: `${base}/informasi`, label: sub.informasi.semua },
      ...(['berkala', 'sertamerta', 'setiapsaat', 'kebijakan', 'permohonan'] as const).map((k) => ({ href: `${base}/informasi#${k}`, label: sub.informasi[k] })),
    ] },
    { key: 'layanan', href: `${base}/layanan`, label: nav.layanan, sub: [{ href: `${base}/layanan`, label: sub.layanan.semua }, ...services.map((s) => ({ href: `${base}/layanan/${s.id}`, label: s.label }))] },
    { key: 'publikasi', href: `${base}/publikasi`, label: nav.publikasi, sub: [
      { href: `${base}/publikasi`, label: sub.publikasi.semua },
      ...(['Berita', 'Artikel', 'Pengumuman'] as const).map((k) => ({ href: `${base}/publikasi?k=${k}`, label: sub.publikasi[k] })),
    ] },
  ];

  const isActive = (key: string, href: string) => (key === 'beranda' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  useEffect(() => { setOpen(false); setDd(null); }, [pathname]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.dd')) setDd(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDd(null); setOpen(false); } };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  const swap = (l: Locale) => pathname.replace(/^\/(id|en)(?=\/|$)/, `/${l}`);
  const rememberLocale = (l: Locale) => { document.cookie = `NEXT_LOCALE=${l};path=/;max-age=31536000;samesite=lax`; };

  return (
    <header>
      <Link className="logo" href={base}>
        <i><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3 4 21h18z" fill="none" stroke="#8fc2ff" strokeWidth="1.4" /><circle cx="13" cy="3" r="2.6" fill="#c9a8ff" /><circle cx="4" cy="21" r="2.6" fill="#8fc2ff" /><circle cx="22" cy="21" r="2.6" fill="#ffc978" /></svg></i>
        ADV Solution
      </Link>
      <button className="burger" type="button" aria-label={nav.menu} aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}><i /></button>
      <nav id="nav" aria-label={nav.main} className={open ? 'open' : undefined}>
        {menu.map((m) => {
          const active = isActive(m.key, m.href);
          if (!m.sub) return <Link key={m.key} href={m.href} className={active ? 'on' : undefined} data-m={m.key}>{m.label}</Link>;
          return (
            <div key={m.key} className={`dd${active ? ' on' : ''}${dd === m.key ? ' open' : ''}`} data-m={m.key}>
              <Link href={m.href}>{m.label}</Link>
              <button className="chev" type="button" aria-expanded={dd === m.key} aria-label={fmt(nav.openSub, { name: m.label })} onClick={() => setDd(dd === m.key ? null : m.key)}>▾</button>
              <div className="sm">{m.sub.map((s) => <Link key={s.href} href={s.href}>{s.label}</Link>)}</div>
            </div>
          );
        })}
      </nav>
      <div className="lang" role="group" aria-label={nav.lang}>
        {(['id', 'en'] as const).map((l) => (
          <Link key={l} href={swap(l)} hrefLang={l} lang={l} aria-current={locale === l} onClick={() => rememberLocale(l)}>{l.toUpperCase()}</Link>
        ))}
      </div>
    </header>
  );
}
