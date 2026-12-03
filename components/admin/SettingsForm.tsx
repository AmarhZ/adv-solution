'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { saveSettings } from '@/app/actions/admin';
import { Fields, type FieldDef } from './Fields';
import type { Settings } from '@/types';

const FIELDS: FieldDef[] = [
  { name: 'alamat', label: 'Alamat', type: 'text', max: 300 },
  { name: 'email', label: 'Email', type: 'email', max: 150 },
  { name: 'telepon', label: 'Telepon / WhatsApp', type: 'text', max: 40 },
  { name: 'jam', label: 'Jam layanan', type: 'text', max: 100 },
  { name: 'jamEn', label: 'Jam layanan (Inggris, opsional)', type: 'text', max: 100 },
  { name: 'peta', label: 'Peta lokasi (tempel tautan embed Google Maps)', type: 'text', max: 700, wide: true },
  { name: 'instagram', label: 'Instagram (URL)', type: 'url', max: 200 },
  { name: 'facebook', label: 'Facebook (URL)', type: 'url', max: 200 },
  { name: 'x', label: 'X / Twitter (URL)', type: 'url', max: 200 },
  { name: 'youtube', label: 'YouTube (URL)', type: 'url', max: 200 },
  { name: 'linkedin', label: 'LinkedIn (URL)', type: 'url', max: 200 },
  { name: 'tiktok', label: 'TikTok (URL)', type: 'url', max: 200 },
];

export default function SettingsForm({ settings }: { settings: Settings }) {
  const [note, setNote] = useState<{ text: string; kind: 'ok' | 'err' | '' }>({ text: '', kind: '' });
  const [pending, start] = useTransition();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveSettings(fd);
      setNote(r.ok ? { text: 'Pengaturan tersimpan.', kind: 'ok' } : { text: r.error, kind: 'err' });
    });
  };
  return (
    <div className="card">
      <h3>Pengaturan situs</h3>
      <p className="sub" style={{ margin: '6px 0 18px' }}>Data ini tampil di footer: kontak, media sosial, dan peta lokasi. Kosongkan kolom yang tidak dipakai.</p>
      <form className="f2" onSubmit={submit} key={JSON.stringify(settings)}>
        <Fields fields={FIELDS} values={settings} />
        <div style={{ flexBasis: '100%' }}><button className="btn" type="submit" disabled={pending}>Simpan pengaturan</button></div>
      </form>
      <div className={`msg ${note.kind}`} role="status" aria-live="polite">{note.text}</div>
    </div>
  );
}
