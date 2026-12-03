'use client';

import { useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import type { Result } from '@/app/actions/admin';
import CoverField from './CoverField';
import DeleteButton from './DeleteButton';
import { Fields, type FieldDef, type Values } from './Fields';

interface Item { id: number; published?: boolean; hasCover?: boolean }
export interface Column<T> { label: string; render: (item: T) => ReactNode }

interface Props<T extends Item> {
  items: T[];
  fields: FieldDef[];
  columns: Column<T>[];
  valuesOf: (item: T) => Values;
  titleOf: (item: T) => string;
  save: (id: number | null, fd: FormData) => Promise<Result>;
  remove: (id: number) => Promise<Result>;
  toggle?: (id: number, published: boolean) => Promise<Result>;
  coverUrl?: (item: T) => string;
  emptyText: string;
}

type Note = { text: string; kind: 'ok' | 'err' | '' };

/** Daftar + formulir tambah/ubah/hapus yang dipakai bersama oleh Publikasi, Informasi Publik, dan Layanan. */
export default function EntityManager<T extends Item>({ items, fields, columns, valuesOf, titleOf, save, remove, toggle, coverUrl, emptyText }: Props<T>) {
  const [editing, setEditing] = useState<T | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [note, setNote] = useState<Note>({ text: '', kind: '' });
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const hasPublished = Boolean(toggle);

  const reset = () => { setEditing(null); setFormKey((k) => k + 1); };
  const fail = (r: Result) => { if (!r.ok) setNote({ text: r.error, kind: 'err' }); };

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await save(editing?.id ?? null, fd);
      if (r.ok) { setNote({ text: editing ? 'Perubahan tersimpan.' : 'Data ditambahkan.', kind: 'ok' }); reset(); } else fail(r);
    });
  }
  const edit = (item: T) => {
    setEditing(item); setFormKey((k) => k + 1); setNote({ text: `Mengubah: ${titleOf(item)}`, kind: '' });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="card">
      <form ref={formRef} className="f2" key={formKey} onSubmit={submit} style={{ scrollMarginTop: 90 }}>
        <Fields fields={fields} values={editing ? valuesOf(editing) : {}} />
        {coverUrl && <CoverField currentUrl={editing?.hasCover ? coverUrl(editing) : null} />}
        {hasPublished && (
          <label className="swl"><span className="sw"><input type="checkbox" name="published" defaultChecked={editing ? Boolean(editing.published) : true} /><s /></span>Tampilkan di situs</label>
        )}
        <button className="btn" type="submit" disabled={pending}>{editing ? 'Simpan perubahan' : 'Tambah'}</button>
        {editing && <button className="btn o" type="button" onClick={() => { reset(); setNote({ text: '', kind: '' }); }}>Batal</button>}
      </form>
      <div className={`msg ${note.kind}`} role="status" aria-live="polite">{note.text}</div>

      <div className="wrap">
        <table>
          <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}{toggle && <th>Tampil</th>}<th /></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                {columns.map((c) => <td key={c.label}>{c.render(item)}</td>)}
                {toggle && (
                  <td>
                    <label className="sw">
                      <input key={`${item.id}:${item.published}`} type="checkbox" defaultChecked={item.published} aria-label={`Tampilkan ${titleOf(item)}`}
                        onChange={(e) => { const v = e.target.checked; start(async () => fail(await toggle(item.id, v))); }} /><s />
                    </label>
                  </td>
                )}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button type="button" className="mini" style={{ color: 'var(--vega)', marginRight: 6 }} onClick={() => edit(item)}>Ubah</button>
                  <DeleteButton onConfirm={() => start(async () => { if (editing?.id === item.id) reset(); fail(await remove(item.id)); })} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {items.length === 0 && <p className="sub" style={{ margin: '14px 0 0' }}>{emptyText}</p>}
    </div>
  );
}
