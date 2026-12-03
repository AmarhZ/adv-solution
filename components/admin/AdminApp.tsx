'use client';

import { useState, useTransition } from 'react';
import { deleteInfo, deleteMessage, deletePublication, deleteService, saveInfo, savePublication, saveService, toggleInfo, toggleService } from '@/app/actions/admin';
import { logout } from '@/app/actions/auth';
import { INFO_CATEGORIES, PUB_CATEGORIES, SERVICE_COLORS, type InfoItem, type Message, type Publication, type Service, type Settings } from '@/types';
import DeleteButton from './DeleteButton';
import EntityManager from './EntityManager';
import type { FieldDef } from './Fields';
import SettingsForm from './SettingsForm';

type Tab = 'dash' | 'pub' | 'info' | 'svc' | 'msg' | 'set';
const TABS: [Tab, string][] = [['dash', 'Dasbor'], ['pub', 'Publikasi'], ['info', 'Informasi Publik'], ['svc', 'Layanan'], ['msg', 'Pesan'], ['set', 'Pengaturan']];

const PUB_FIELDS: FieldDef[] = [
  { name: 'title', label: 'Judul', type: 'text', max: 200, wide: true },
  { name: 'category', label: 'Kategori', type: 'select', options: PUB_CATEGORIES },
  { name: 'body', label: 'Isi artikel (paragraf dipisah baris kosong, ## untuk subjudul)', type: 'textarea', rows: 8, max: 20000, wide: true },
  { name: 'titleEn', label: 'Judul (Inggris)', type: 'text', max: 200, wide: true, en: true },
  { name: 'bodyEn', label: 'Isi artikel (Inggris)', type: 'textarea', rows: 6, max: 20000, wide: true, en: true },
];
const INFO_FIELDS: FieldDef[] = [
  { name: 'title', label: 'Judul informasi', type: 'text', max: 150, wide: true },
  { name: 'category', label: 'Kategori', type: 'select', options: INFO_CATEGORIES },
  { name: 'sortOrder', label: 'Urutan (angka kecil dulu)', type: 'number', default: 0 },
  { name: 'url', label: 'Tautan dokumen (opsional, https://…)', type: 'url', max: 500 },
  { name: 'description', label: 'Keterangan singkat', type: 'textarea', max: 500, wide: true },
  { name: 'titleEn', label: 'Judul (Inggris)', type: 'text', max: 150, wide: true, en: true },
  { name: 'descriptionEn', label: 'Keterangan (Inggris)', type: 'textarea', max: 500, wide: true, en: true },
];
const SVC_FIELDS: FieldDef[] = [
  { name: 'title', label: 'Nama layanan', type: 'text', max: 120, wide: true },
  { name: 'color', label: 'Warna bintang', type: 'select', options: SERVICE_COLORS },
  { name: 'sortOrder', label: 'Urutan (angka kecil dulu)', type: 'number', default: 0 },
  { name: 'priceNote', label: 'Harga atau catatan (opsional)', type: 'text', max: 100 },
  { name: 'duration', label: 'Estimasi pengerjaan (opsional)', type: 'text', max: 60 },
  { name: 'description', label: 'Deskripsi singkat', type: 'textarea', max: 400, wide: true },
  { name: 'body', label: 'Deskripsi lengkap (## untuk subjudul)', type: 'textarea', rows: 5, max: 5000, wide: true },
  { name: 'features', label: 'Fitur (satu per baris, maks. 12)', type: 'textarea', rows: 5, max: 1500 },
  { name: 'steps', label: 'Alur kerja (satu tahap per baris, maks. 12)', type: 'textarea', rows: 5, max: 1500 },
  { name: 'titleEn', label: 'Nama layanan (Inggris)', type: 'text', max: 120, wide: true, en: true },
  { name: 'priceNoteEn', label: 'Harga/catatan (Inggris)', type: 'text', max: 100, en: true },
  { name: 'durationEn', label: 'Estimasi (Inggris)', type: 'text', max: 60, en: true },
  { name: 'descriptionEn', label: 'Deskripsi singkat (Inggris)', type: 'textarea', max: 400, wide: true, en: true },
  { name: 'bodyEn', label: 'Deskripsi lengkap (Inggris)', type: 'textarea', rows: 4, max: 5000, wide: true, en: true },
  { name: 'featuresEn', label: 'Fitur (Inggris), satu per baris', type: 'textarea', rows: 4, max: 1500, en: true },
  { name: 'stepsEn', label: 'Alur kerja (Inggris), satu tahap per baris', type: 'textarea', rows: 4, max: 1500, en: true },
];

const date = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const tag = (t: string) => <span className="tag">{t}</span>;

interface Props { email: string; publications: Publication[]; info: InfoItem[]; services: Service[]; messages: Message[]; settings: Settings }

export default function AdminApp({ email, publications, info, services, messages, settings }: Props) {
  const [tab, setTab] = useState<Tab>('dash');
  const [, start] = useTransition();

  return (
    <>
      <div className="admin-top">
        <div><h2 style={{ fontSize: '1.8rem' }}>Panel admin</h2><p className="muted" style={{ margin: 0 }}>Masuk sebagai {email}</p></div>
        <form action={logout}><button className="btn o" type="submit" style={{ margin: 0 }}>Keluar</button></form>
      </div>
      <div className="adm">
        <div className="side" role="tablist" aria-label="Menu admin">
          {TABS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : undefined} onClick={() => setTab(k)}>{label}</button>)}
        </div>
        <div>
          {tab === 'dash' && (
            <div className="grid">
              <div className="card"><p>Publikasi</p><div className="stat">{publications.length}</div></div>
              <div className="card"><p>Informasi publik</p><div className="stat">{info.length}</div></div>
              <div className="card"><p>Layanan</p><div className="stat">{services.length}</div></div>
              <div className="card"><p>Pesan masuk</p><div className="stat">{messages.length}</div></div>
            </div>
          )}
          {tab === 'pub' && (
            <EntityManager<Publication>
              items={publications} fields={PUB_FIELDS} titleOf={(p) => p.title} emptyText="Belum ada publikasi."
              valuesOf={(p) => ({ ...p })} save={savePublication} remove={deletePublication}
              coverUrl={(p) => `/api/sampul?id=${p.id}&v=${p.version}`}
              columns={[{ label: 'Judul', render: (p) => p.title }, { label: 'Kategori', render: (p) => tag(p.category) }, { label: 'Tanggal', render: (p) => date(p.createdAt) }]}
            />
          )}
          {tab === 'info' && (
            <EntityManager<InfoItem>
              items={info} fields={INFO_FIELDS} titleOf={(i) => i.title} emptyText="Belum ada data."
              valuesOf={(i) => ({ ...i })} save={saveInfo} remove={deleteInfo} toggle={toggleInfo}
              columns={[{ label: 'Urutan', render: (i) => i.sortOrder }, { label: 'Judul', render: (i) => <>{i.title}{i.url && <small title="Ada tautan dokumen"> 🔗</small>}</> }, { label: 'Kategori', render: (i) => tag(i.category) }]}
            />
          )}
          {tab === 'svc' && (
            <EntityManager<Service>
              items={services} fields={SVC_FIELDS} titleOf={(s) => s.title} emptyText="Belum ada layanan."
              valuesOf={(s) => ({ ...s })} save={saveService} remove={deleteService} toggle={toggleService}
              coverUrl={(s) => `/api/sampul?t=layanan&id=${s.id}&v=${s.version}`}
              columns={[{ label: 'Urutan', render: (s) => s.sortOrder }, { label: 'Layanan', render: (s) => s.title }, { label: 'Harga', render: (s) => s.priceNote || '–' }]}
            />
          )}
          {tab === 'msg' && (
            <div className="card wrap">
              <table>
                <thead><tr><th>Pengirim</th><th>Pesan</th><th>Tanggal</th><th /></tr></thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m.id}>
                      <td>{m.name}<br /><small className="muted">{m.email}</small></td>
                      <td>{m.body}</td><td>{date(m.createdAt)}</td>
                      <td><DeleteButton onConfirm={() => start(async () => { await deleteMessage(m.id); })} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {messages.length === 0 && <p className="sub" style={{ margin: '14px 0 0' }}>Belum ada pesan masuk.</p>}
            </div>
          )}
          {tab === 'set' && <SettingsForm settings={settings} />}
        </div>
      </div>
    </>
  );
}
