'use client';

import { useActionState } from 'react';
import { sendMessage, type ContactState } from '@/app/actions/contact';
import type { Dict } from '@/lib/i18n';

const initial: ContactState = { status: 'idle' };

export default function ContactForm({ dict, defaultMessage = '' }: { dict: Dict['contact']; defaultMessage?: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const values = state.status === 'error' ? state.values : undefined;
  const message = state.status === 'ok' ? dict.ok
    : state.status === 'error' ? { invalid: dict.errInvalid, rate: dict.errRate, fail: dict.errFail }[state.code] : '';

  return (
    <div className="card" id="kontak" style={{ marginTop: 60 }}>
      <h2 style={{ fontSize: '1.8rem' }}>{dict.title}</h2>
      <p className="sub">{dict.sub}</p>
      <form className="f" action={action} key={state.status === 'ok' ? 'sent' : 'form'}>
        <div className="hp" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
        <label>{dict.name}<input name="nama" required maxLength={100} autoComplete="name" defaultValue={values?.nama} /></label>
        <label>{dict.email}<input name="email" type="email" required maxLength={150} autoComplete="email" defaultValue={values?.email} /></label>
        <label>{dict.message}<textarea name="pesan" required minLength={10} maxLength={2000} defaultValue={values?.pesan ?? defaultMessage} /></label>
        <div><button className="btn" type="submit" disabled={pending}>{pending ? dict.sending : dict.send}</button></div>
        <div className={`msg ${state.status === 'ok' ? 'ok' : state.status === 'error' ? 'err' : ''}`} role="status" aria-live="polite">{message}</div>
      </form>
    </div>
  );
}
