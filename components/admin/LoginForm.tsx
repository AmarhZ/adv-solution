'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/app/actions/auth';

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <div className="card" style={{ maxWidth: 420, margin: '8vh auto 0' }}>
      <h3>Masuk admin</h3>
      <form className="f" action={action} style={{ marginTop: 14 }}>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Kata sandi<input name="password" type="password" required autoComplete="current-password" /></label>
        <div><button className="btn" type="submit" disabled={pending}>{pending ? 'Memeriksa…' : 'Masuk'}</button></div>
        <div className="msg err" role="status" aria-live="polite">{state.error}</div>
      </form>
    </div>
  );
}
