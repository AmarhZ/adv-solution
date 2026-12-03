'use client';

import { useEffect } from 'react';

/** Efek miring 3D pada kartu `.tilt` mengikuti kursor (hanya perangkat dengan hover). */
export default function Effects() {
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return;
    let current: HTMLElement | null = null;
    const reset = () => { if (current) current.style.transform = ''; current = null; };
    const onMove = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('.tilt') as HTMLElement | null;
      if (el !== current) reset();
      if (!el || document.documentElement.classList.contains('a-mo')) return;
      current = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    };
    document.addEventListener('mousemove', onMove);
    return () => { document.removeEventListener('mousemove', onMove); reset(); };
  }, []);
  return null;
}
