'use client';

import { useState } from 'react';
import { shrinkImage } from '@/lib/image';

/** Pilih gambar sampul. Field tersembunyi `cover` hanya dikirim bila diubah (data URL = ganti, kosong = hapus). */
export default function CoverField({ currentUrl }: { currentUrl: string | null }) {
  const [value, setValue] = useState<string | undefined>(undefined);
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const [error, setError] = useState('');

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('File harus berupa gambar.');
    try {
      const data = await shrinkImage(file);
      setValue(data); setPreview(data); setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gambar tidak dapat dibaca.');
    }
  }

  return (
    <div className="cvrow">
      <label htmlFor="cover-file">Gambar sampul</label>
      <input id="cover-file" type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
      {preview && <img className="cvp" src={preview} alt="Pratinjau sampul" />}
      {preview && <button type="button" className="mini" onClick={() => { setValue(''); setPreview(null); }}>Hapus sampul</button>}
      <span>{error || 'Dikecilkan otomatis agar ringan.'}</span>
      {value !== undefined && <input type="hidden" name="cover" value={value} />}
    </div>
  );
}
