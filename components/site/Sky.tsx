'use client';

import { useEffect, useRef } from 'react';

interface Star { x: number; y: number; z: number; r: number; t: number; c: string }
interface Anchor { n: string; s: string; x: number; y: number; z: number; c: string; r: number }

const ANCHORS: Anchor[] = [
  { n: 'Vega', s: 'Lyra', x: -300, y: -170, z: 60, c: '143,194,255', r: 9 },
  { n: 'Deneb', s: 'Cygnus', x: 320, y: -90, z: -150, c: '201,168,255', r: 8 },
  { n: 'Altair', s: 'Aquila', x: 40, y: 240, z: 110, c: '255,201,120', r: 8 },
];

/** Panel langit 3D: bintang berkedalaman + Segitiga Musim Panas, bergerak mengikuti kursor/kemiringan ponsel. */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !box || !ctx) return;

    let W = 0, H = 0, yaw = 0, pit = 0, ty = 0, tp = 0, raf = 0, visible = true;
    const resize = () => {
      const D = Math.min(devicePixelRatio || 1, 2);
      W = box.clientWidth; H = box.clientHeight;
      canvas.width = W * D; canvas.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0);
    };
    resize();

    const rnd = Math.random;
    const stars: Star[] = Array.from({ length: W < 420 ? 220 : 380 }, () => ({
      x: (rnd() - 0.5) * 1800, y: (rnd() - 0.5) * 1300, z: (rnd() - 0.5) * 1800, r: rnd() * 1.3 + 0.4, t: rnd() * 6,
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
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const still = motionOff();
      const t = still ? 0 : ms * 0.001;
      yaw += ((still ? 0 : ty) + Math.sin(t * 0.15) * 0.25 - yaw) * 0.03;
      pit += ((still ? 0 : tp) - pit) * 0.03;
      ctx.clearRect(0, 0, W, H);

      for (const s of stars) {
        const p = project(s.x, s.y, s.z);
        if (p.k <= 0) continue;
        ctx.globalAlpha = Math.min(1, p.k * 1.1) * (0.5 + 0.5 * Math.sin(t * 2 + s.t));
        ctx.fillStyle = `rgb(${s.c})`;
        ctx.beginPath(); ctx.arc(W / 2 + p.x * 0.8, H / 2 + p.y * 0.8, s.r * p.k * 1.6, 0, 7); ctx.fill();
      }

      const scale = Math.min(W, H) / 560;
      const q = ANCHORS.map((o) => { const p = project(o.x * scale, o.y * scale, o.z * scale); return { o, x: W / 2 + p.x, y: H / 2 + p.y, k: p.k }; });
      ctx.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const a = q[i], b = q[(i + 1) % 3];
        const l = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        l.addColorStop(0, `rgba(${a.o.c},.75)`); l.addColorStop(1, `rgba(${b.o.c},.75)`);
        ctx.strokeStyle = l; ctx.lineWidth = 1.4; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 12;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      const fs = Math.max(12, Math.min(16, W / 34));
      for (const s of q) {
        const r = s.o.r * s.k * (1 + 0.12 * Math.sin(t * 2 + s.x)) * Math.max(0.8, scale);
        const gl = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 7);
        gl.addColorStop(0, `rgba(${s.o.c},.9)`); gl.addColorStop(0.25, `rgba(${s.o.c},.25)`); gl.addColorStop(1, `rgba(${s.o.c},0)`);
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, s.y, r * 7, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.55, 0, 7); ctx.fill();
        ctx.fillStyle = `rgb(${s.o.c})`; ctx.font = `600 ${fs}px system-ui, sans-serif`; ctx.fillText(s.o.n, s.x + r * 2.2, s.y - r * 1.2);
        ctx.fillStyle = 'rgba(233,238,255,.6)'; ctx.font = `${fs - 3}px system-ui, sans-serif`; ctx.fillText(s.o.s, s.x + r * 2.2, s.y + fs * 0.5);
      }
    };

    const onMove = (e: MouseEvent) => { ty = (e.clientX / innerWidth - 0.5) * 0.7; tp = (e.clientY / innerHeight - 0.5) * 0.4; };
    const onTilt = (e: DeviceOrientationEvent) => { if (e.gamma != null) { ty = (e.gamma / 90) * 0.5; tp = (((e.beta ?? 45) - 45) / 90) * 0.3; } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const ro = new ResizeObserver(resize);
    io.observe(box); ro.observe(box);
    addEventListener('mousemove', onMove); addEventListener('deviceorientation', onTilt);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('mousemove', onMove); removeEventListener('deviceorientation', onTilt); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
