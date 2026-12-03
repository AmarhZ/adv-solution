'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

interface Props { placeholder: string; label: string; clear: string; initial: string }

/** Kolom cari: memperbarui ?q= di URL (tertunda 250 ms) sehingga hasil dirender di server. */
export default function PubSearch({ placeholder, label, clear, initial }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setValue(initial), [initial]);

  const push = (q: string) => {
    const p = new URLSearchParams(params.toString());
    if (q.trim()) p.set('q', q.trim()); else p.delete('q');
    p.delete('page');
    start(() => router.replace(`${pathname}${p.size ? `?${p}` : ''}`, { scroll: false }));
  };
  const change = (v: string) => { setValue(v); clearTimeout(timer.current); timer.current = setTimeout(() => push(v), 250); };

  return (
    <div className="search" role="search" aria-busy={pending}>
      <input type="search" value={value} placeholder={placeholder} aria-label={label} autoComplete="off"
        onChange={(e) => change(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') { setValue(''); push(''); } }} />
      {value && <button type="button" aria-label={clear} onClick={() => { setValue(''); push(''); }}>×</button>}
    </div>
  );
}
