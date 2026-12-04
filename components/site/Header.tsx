'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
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

const LOCALES = ['id', 'en'] as const;
const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" /></svg>
);
const Logo = ({ href }: { href: string }) => (
  <Link className="logo" href={href}>
    <i><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3 4 21h18z" fill="none" stroke="#2f6fe0" strokeWidth="1.4" /><circle cx="13" cy="3" r="2.6" fill="#7a4ee0" /><circle cx="4" cy="21" r="2.6" fill="#2f6fe0" /><circle cx="22" cy="21" r="2.6" fill="#ffb347" /></svg></i>
    ADV Solution
  </Link>
);

/** Kunci scroll halaman selama laci atau lapisan pencarian terbuka. */
function useScrollLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [on]);
}

export default function Header({ locale, nav, sub, services }: Props) {
  const pathname = usePathname();
  const base = `/${locale}`;
  const [mega, setMega] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [lang, setLang] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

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
  const isActive = (m: MenuItem) => (m.key === 'beranda' ? pathname === m.href : pathname === m.href || pathname.startsWith(`${m.href}/`));
  const swap = (l: Locale) => pathname.replace(/^\/(id|en)(?=\/|$)/, `/${l}`);
  const remember = (l: Locale) => { document.cookie = `NEXT_LOCALE=${l};path=/;max-age=31536000;samesite=lax`; };

  useScrollLock(drawer || search);

  // tutup semua panel saat pindah halaman
  useEffect(() => { setMega(null); setDrawer(false); setSearch(false); setLang(false); }, [pathname]);

  // bayangan + header mengecil saat digulir
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // Esc, klik di luar, dan penutupan laci saat layar melebar
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMega(null); setLang(false); setSearch(false);
      setDrawer((open) => { if (open) burger.current?.focus(); return false; });
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('.sh-lang')) setLang(false);
      if (!t.closest('.sh')) setMega(null);
    };
    const mq = window.matchMedia('(min-width: 1001px)');
    const onMq = () => { if (mq.matches) setDrawer(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    mq.addEventListener('change', onMq);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); mq.removeEventListener('change', onMq); };
  }, []);

  useEffect(() => { if (drawer) drawerRef.current?.querySelector<HTMLElement>('button')?.focus(); }, [drawer]);
  useEffect(() => { if (search) searchInput.current?.focus(); }, [search]);

  const closeDrawer = () => { setDrawer(false); burger.current?.focus(); };
  const trapTab = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab' || !drawerRef.current) return;
    const items = [...drawerRef.current.querySelectorAll<HTMLElement>('a[href], button, input')].filter((el) => getComputedStyle(el).visibility !== 'hidden');
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <>
      <header className={`sh${scrolled ? ' scrolled' : ''}`} onMouseLeave={() => setMega(null)}>
        <div className="sh-in">
          <Logo href={base} />
          <nav className="nav-d" aria-label={nav.main}>
            <ul>
              {menu.map((m) => {
                const open = mega === m.key;
                return (
                  <li key={m.key} className={`${m.sub ? 'has-sub ' : ''}${isActive(m) ? 'on ' : ''}${open ? 'open' : ''}`} onMouseEnter={() => setMega(m.sub ? m.key : null)}>
                    <Link href={m.href} aria-current={isActive(m) ? 'page' : undefined}>{m.label}</Link>
                    {m.sub && <button type="button" className="nv-chev" aria-expanded={open} aria-controls={`mega-${m.key}`} aria-label={fmt(nav.openSub, { name: m.label })} onClick={() => { setLang(false); setMega(open ? null : m.key); }}>▾</button>}
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="sh-r">
            <button type="button" className="icon-btn" aria-label={nav.search} onClick={() => { setMega(null); setSearch(true); }}><SearchIcon /></button>
            <div className="sh-lang">
              <button type="button" className="lang-btn" aria-haspopup="true" aria-expanded={lang} aria-label={nav.langLabel} onClick={() => { setMega(null); setLang((o) => !o); }}>{locale.toUpperCase()} <span aria-hidden="true">▾</span></button>
              <ul className={`lang-menu${lang ? ' open' : ''}`}>
                {LOCALES.map((l) => <li key={l}><Link href={swap(l)} hrefLang={l} lang={l} aria-current={locale === l} onClick={() => remember(l)}>{nav.langNames[l]}</Link></li>)}
              </ul>
            </div>
            <button ref={burger} type="button" className="burger2" aria-label={nav.openMenu} aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(true)}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>

        {menu.filter((m) => m.sub).map((m) => (
          <div key={m.key} id={`mega-${m.key}`} className={`mega${mega === m.key ? ' open' : ''}`} role="region" aria-label={m.label}>
            <div className="mega-in">
              <div className="mega-intro"><h3>{m.label}</h3><p>{nav.intro[m.key]}</p><Link href={m.href}>{nav.viewAll} →</Link></div>
              <ul className="mega-grid">
                {m.sub!.map((s, i) => <li key={s.href} style={stagger(i)}><Link href={s.href}><b>{s.label}</b><span>{nav.learnMore} →</span></Link></li>)}
              </ul>
            </div>
          </div>
        ))}
      </header>

      <div className={`dr-ov${drawer ? ' open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside id="drawer" ref={drawerRef} className={`dr${drawer ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label={nav.menu} onKeyDown={trapTab}>
        <div className="dr-top">
          <Logo href={base} />
          <button type="button" className="icon-btn" aria-label={nav.closeMenu} onClick={closeDrawer}>×</button>
        </div>
        <form className="dr-search" action={`${base}/publikasi`} role="search">
          <input name="q" type="search" placeholder={nav.searchPh} aria-label={nav.search} />
          <button type="submit" aria-label={nav.search}><SearchIcon /></button>
        </form>
        <ul className="dr-list">
          {menu.map((m, i) => {
            const open = acc === m.key;
            return (
              <li key={m.key} style={stagger(i)}>
                <div className={`dr-row${isActive(m) ? ' on' : ''}${open ? ' open' : ''}`}>
                  <Link href={m.href}>{m.label}</Link>
                  {m.sub && <button type="button" className="nv-chev" aria-expanded={open} aria-controls={`acc-${m.key}`} aria-label={fmt(nav.openSub, { name: m.label })} onClick={() => setAcc(open ? null : m.key)}>▾</button>}
                </div>
                {m.sub && <div id={`acc-${m.key}`} className={`dr-sub${open ? ' open' : ''}`}><ul>{m.sub.map((s) => <li key={s.href}><Link href={s.href}>{s.label}</Link></li>)}</ul></div>}
              </li>
            );
          })}
        </ul>
        <div className="dr-lang" role="group" aria-label={nav.langLabel}>
          {LOCALES.map((l) => <Link key={l} href={swap(l)} hrefLang={l} lang={l} aria-current={locale === l} onClick={() => remember(l)}>{nav.langNames[l]}</Link>)}
        </div>
      </aside>

      <div className={`so${search ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label={nav.search}>
        <button type="button" className="icon-btn so-close" aria-label={nav.close} tabIndex={search ? 0 : -1} onClick={() => setSearch(false)}>×</button>
        <h2>{nav.searchTitle}</h2>
        <form action={`${base}/publikasi`} role="search">
          <input ref={searchInput} name="q" type="search" placeholder={nav.searchPh} aria-label={nav.search} tabIndex={search ? 0 : -1} autoComplete="off" />
          <button type="submit" tabIndex={search ? 0 : -1}>{nav.searchBtn}</button>
        </form>
      </div>
    </>
  );
}
