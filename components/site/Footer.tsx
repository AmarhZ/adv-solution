import Link from 'next/link';
import type { Dict } from '@/lib/i18n';
import type { Locale, Settings } from '@/types';

const SOCIAL = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['x', 'X'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok']] as const;

export default function Footer({ locale, dict, nav, settings }: { locale: Locale; dict: Dict['footer']; nav: Dict['nav']; settings: Settings }) {
  const base = `/${locale}`;
  const social = SOCIAL.filter(([k]) => settings[k]);
  const hours = (locale === 'en' && settings.jamEn) || settings.jam;
  const hasContact = Boolean(settings.alamat || settings.email || settings.telepon || hours);

  return (
    <footer>
      <div className="ft">
        <div>
          <Link className="logo" href={base}>
            <i><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3 4 21h18z" fill="none" stroke="#8fc2ff" strokeWidth="1.4" /><circle cx="13" cy="3" r="2.6" fill="#c9a8ff" /><circle cx="4" cy="21" r="2.6" fill="#8fc2ff" /><circle cx="22" cy="21" r="2.6" fill="#ffc978" /></svg></i>
            ADV Solution
          </Link>
          <p>{dict.tagline}</p>
          {social.length > 0 && (
            <div>
              <h4 style={{ marginTop: 20 }}>{dict.follow}</h4>
              <div className="soc">{social.map(([k, name]) => <a key={k} href={settings[k]} target="_blank" rel="noopener noreferrer">{name}</a>)}</div>
            </div>
          )}
        </div>
        <div>
          <h4>{dict.menu}</h4>
          <Link href={base}>{nav.home}</Link><Link href={`${base}/profil`}>{nav.profil}</Link><Link href={`${base}/informasi`}>{nav.informasi}</Link>
          <Link href={`${base}/layanan`}>{nav.layanan}</Link><Link href={`${base}/publikasi`}>{nav.publikasi}</Link>
        </div>
        <div>
          <h4>{dict.links}</h4>
          <Link href={`${base}/informasi#kebijakan`}>{dict.privacy}</Link>
          <Link href={`${base}/informasi#permohonan`}>{dict.request}</Link>
          <Link href={`${base}#kontak`}>{dict.contactUs}</Link>
          <Link href="/admin">{dict.admin}</Link>
        </div>
        <div>
          <h4>{dict.contact}</h4>
          <address>
            {settings.alamat && <span>{settings.alamat}</span>}
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            {settings.telepon && <a href={`tel:${settings.telepon.replace(/[^+\d]/g, '')}`}>{settings.telepon}</a>}
            {hours && <span>{hours}</span>}
            {!hasContact && <span>{dict.sendVia} <Link href={`${base}#kontak`} style={{ display: 'inline', padding: 0, textDecoration: 'underline' }}>{dict.form}</Link>.</span>}
          </address>
        </div>
      </div>
      {settings.peta && (
        <div className="ftmap"><iframe src={settings.peta} title={dict.mapTitle} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      )}
      <div className="ftb">© {new Date().getFullYear()} {dict.rights}</div>
    </footer>
  );
}
