'use client';

import { useEffect, useState } from 'react';

/** Hapus dua langkah: klik pertama meminta konfirmasi ("Yakin?"), klik kedua menghapus. */
export default function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (!sure) return;
    const t = setTimeout(() => setSure(false), 3000);
    return () => clearTimeout(t);
  }, [sure]);
  return <button type="button" className="mini" onClick={() => (sure ? onConfirm() : setSure(true))}>{sure ? 'Yakin?' : 'Hapus'}</button>;
}
