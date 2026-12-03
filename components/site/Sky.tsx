'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface Star { x: number; y: number; z: number; r: number; t: number; c: string }
interface Anchor { n: string; s: string; x: number; y: number; z: number; c: string; r: number }

const ANCHORS: Anchor[] = [
  { n: 'Vega', s: 'Lyra', x: -300, y: -170, z: 60, c: '143,194,255', r: 9 },
  { n: 'Deneb', s: 'Cygnus', x: 320, y: -90, z: -150, c: '201,168,255', r: 8 },
  { n: 'Altair', s: 'Aquila', x: 40, y: 240, z: 110, c: '255,201,120', r: 8 },
];

/** Latar langit 3D: bintang berkedalaman + Segitiga Musim Panas (Altair, Deneb, Vega). */
export default function Sky({ homePath }: { homePath: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const hero = useRef(false);
  hero.current = pathname === homePath;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let W = 0, H = 0, D = 1, yaw = 0, pit = 0, ty = 0, tp = 0, raf = 0;
    const small = () => innerWidth < 760;
    const resize = () => {
      W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, small() ? 1.5 : 2);
      canvas.width = W * D; canvas.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0);
    };
    resize();

    const rnd = Math.random;
    const stars: Star[] = Array.from({ length: small() ? 320 : 700 }, () => ({
      x: (rnd() - 0.5) * 2400, y: (rnd() - 0.5) * 1600, z: (rnd() - 0.5) * 2000, r: rnd() * 1.4 + 0.3, t: rnd() * 6,
      c: rnd() < 0.15 ? '255,201,120' : rnd() < 0.3 ? '143,194,255' : '233,238,255',
    }));

    const project = (x: number, y: number, z: number) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      const a = x * cy + z * sy, b = -x * sy + z * cy, c = y * cp - b * sp, d = y * sp + b * cp;
      const k = 900 / (900 + d + 700);
      return { x: a * k, y: c * k, k };
    };

    const motionOff = () => document.documentElement.classList.contains('a-mo') || matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (ms: number) => {
      const still = motionOff();
      const t = still ? 0 : ms * 0.001;
      yaw += ((still ? 0 : ty) + Math.sin(t * 0.15) * 0.25 - yaw) * 0.03;
      pit += ((still ? 0 : tp) - pit) * 0.03;
      ctx.fillStyle = '#04050e'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(W * 0.7, H * 0.4, 0, W * 0.7, H * 0.4, W * 0.6);
      g.addColorStop(0, 'rgba(90,70,190,.18)'); g.addColorStop(0.6, 'rgba(30,50,120,.08)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      const isHero = hero.current;
      const alpha = isHero ? 1 : 0.35;
      const scale = (Math.min(W, H) / 620) * (isHero ? 1 : 0.7);
      const ox = isHero && W > 860 ? W * 0.68 : W * 0.5;
      const oy = isHero && W <= 860 ? H * 0.72 : H * 0.48;

      for (const s of stars) {
        const p = project(s.x, s.y, s.z);
        if (p.k <= 0) continue;
        ctx.globalAlpha = Math.min(1, p.k * 1.1) * (0.6 + 0.4 * Math.sin(t * 2 + s.t)) * (isHero ? 1 : 0.7);
        ctx.fillStyle = `rgb(${s.c})`;
        ctx.beginPath(); ctx.arc(W / 2 + p.x, H / 2 + p.y, s.r * p.k * 1.6, 0, 7); ctx.fill();
      }

      const q = ANCHORS.map((o) => { const p = project(o.x * scale, o.y * scale, o.z * scale); return { o, x: ox + p.x, y: oy + p.y, k: p.k }; });
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 3; i++) {
        const a = q[i], b = q[(i + 1) % 3];
        const l = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        l.addColorStop(0, `rgba(${a.o.c},.7)`); l.addColorStop(1, `rgba(${b.o.c},.7)`);
        ctx.strokeStyle = l; ctx.lineWidth = 1.4; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 12;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const s of q) {
        const r = s.o.r * s.k * (1 + 0.12 * Math.sin(t * 2 + s.x));
        const gl = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 7);
        gl.addColorStop(0, `rgba(${s.o.c},.9)`); gl.addColorStop(0.25, `rgba(${s.o.c},.25)`); gl.addColorStop(1, `rgba(${s.o.c},0)`);
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, s.y, r * 7, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.55, 0, 7); ctx.fill();
        if (isHero) {
          ctx.fillStyle = `rgb(${s.o.c})`; ctx.font = '600 15px system-ui, sans-serif'; ctx.fillText(s.o.n, s.x + r * 2.2, s.y - r * 1.2);
          ctx.fillStyle = 'rgba(233,238,255,.55)'; ctx.font = '12px system-ui, sans-serif'; ctx.fillText(s.o.s, s.x + r * 2.2, s.y + 6);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: MouseEvent) => { ty = (e.clientX / W - 0.5) * 0.7; tp = (e.clientY / H - 0.5) * 0.4; };
    const onTilt = (e: DeviceOrientationEvent) => { if (e.gamma != null) { ty = (e.gamma / 90) * 0.5; tp = (((e.beta ?? 45) - 45) / 90) * 0.3; } };
    addEventListener('mousemove', onMove);
    addEventListener('deviceorientation', onTilt);
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('mousemove', onMove);
      removeEventListener('deviceorientation', onTilt);
      removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} id="sky" aria-hidden="true" />;
}
