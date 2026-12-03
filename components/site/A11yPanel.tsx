'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dict } from '@/lib/i18n';
import type { Locale } from '@/types';

type Mode = 'normal' | 'high' | 'mono' | 'neg' | 'sepia' | 'pucat' | 'sat';
type Toggle = 'ul' | 'mo' | 'fn' | 'ls' | 'hi';
interface State { fs: number; cm: Mode; ul: boolean; mo: boolean; fn: boolean; ls: boolean; hi: boolean }

const DEFAULTS: State = { fs: 100, cm: 'normal', ul: false, mo: false, fn: false, ls: false, hi: false };
const MODES: Mode[] = ['normal', 'high', 'mono', 'neg', 'sepia', 'pucat', 'sat'];
const TOGGLES: Toggle[] = ['ul', 'mo', 'fn', 'ls', 'hi'];
const STORAGE = 'adv-a11y';

function apply(s: State) {
  const h = document.documentElement;
  h.style.fontSize = `${s.fs}%`;
  if (s.cm === 'normal') h.removeAttribute('data-cm'); else h.dataset.cm = s.cm;
  h.classList.toggle('a-ul', s.ul); h.classList.toggle('a-mo', s.mo); h.classList.toggle('a-fn', s.fn);
  h.classList.toggle('a-ls', s.ls); h.classList.toggle('a-hi', s.hi);
}

export default function A11yPanel({ dict, locale }: { dict: Dict['a11y']; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<State>(DEFAULTS);
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    setCanSpeak('speechSynthesis' in window);
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) ?? '{}') as Partial<State>;
      const next: State = { ...DEFAULTS, ...raw, fs: Math.min(150, Math.max(80, Number(raw.fs) || 100)), cm: MODES.includes(raw.cm as Mode) ? (raw.cm as Mode) : 'normal' };
      setS(next);
    } catch { /* abaikan */ }
    loaded.current = true;
  }, []);

  useEffect(() => {
    apply(s);
    if (loaded.current) { try { localStorage.setItem(STORAGE, JSON.stringify(s)); } catch { /* abaikan */ } }
  }, [s]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const onClick = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('#aPanel, #aBtn')) setOpen(false); };
    document.addEventListener('keydown', onKey); document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, []);

  const stop = () => { window.speechSynthesis?.cancel(); setSpeaking(false); };
  useEffect(() => stop, []);

  const speak = () => {
    if (speaking) return stop();
    const text = (document.querySelector('main')?.textContent ?? '').replace(/\s+/g, ' ').slice(0, 4000);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale === 'en' ? 'en-US' : 'id-ID';
    u.onend = () => setSpeaking(false);
    speechSynthesis.cancel(); speechSynthesis.speak(u); setSpeaking(true);
  };

  const size = (d: number) => setS((p) => ({ ...p, fs: Math.min(150, Math.max(80, p.fs + d)) }));

  return (
    <>
      <button ref={btn} id="aBtn" className="a11y-btn" type="button" aria-expanded={open} aria-controls="aPanel" aria-label={dict.open} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4.5" r="2.2" /><path d="M4 8.5h16v2.2h-5.6v3.3l2.2 6.5h-2.3L12 15.7l-2.3 4.8H7.4l2.2-6.5v-3.3H4z" /></svg>
      </button>
      <div id="aPanel" className="a11y" role="dialog" aria-label={dict.title} hidden={!open}>
        <div className="ah"><b>{dict.open}</b><button type="button" aria-label={dict.close} onClick={() => { setOpen(false); btn.current?.focus(); }}>×</button></div>
        <h5>{dict.textSize}</h5>
        <div className="ar">
          <button type="button" aria-label={dict.smaller} onClick={() => size(-10)}>A−</button>
          <output>{s.fs}%</output>
          <button type="button" aria-label={dict.larger} onClick={() => size(10)}>A+</button>
        </div>
        <h5>{dict.colors}</h5>
        <div className="ag">{MODES.map((m) => <button key={m} type="button" aria-pressed={s.cm === m} onClick={() => setS((p) => ({ ...p, cm: m }))}>{dict[m]}</button>)}</div>
        <h5>{dict.extra}</h5>
        <div className="ag">{TOGGLES.map((t) => <button key={t} type="button" aria-pressed={s[t]} onClick={() => setS((p) => ({ ...p, [t]: !p[t] }))}>{dict[t]}</button>)}</div>
        {canSpeak && <button type="button" className="full" aria-pressed={speaking} onClick={speak}>{dict.speak}</button>}
        <button type="button" className="full" onClick={() => { setS(DEFAULTS); stop(); }}>{dict.reset}</button>
      </div>
    </>
  );
}
