'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { sql, type Row } from '@/lib/db';
import { clientIp, createSession, destroySession } from '@/lib/auth';

export interface LoginState { error?: string }
const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10);

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').toLowerCase().trim();
  const password = String(formData.get('password') ?? '');
  const ip = await clientIp();

  const [{ n }] = (await sql`SELECT count(*)::int AS n FROM login_attempts WHERE ip=${ip} AND at > now() - interval '15 minutes'`) as Row[];
  if (Number(n) >= 5) return { error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' };

  const [user] = (await sql`SELECT id, email, password_hash FROM admins WHERE email=${email}`) as Row[];
  const ok = await bcrypt.compare(password, user ? String(user.password_hash) : DUMMY_HASH);
  if (!user || !ok) {
    await sql`INSERT INTO login_attempts (ip) VALUES (${ip})`;
    return { error: 'Email atau kata sandi salah' };
  }
  await sql`DELETE FROM login_attempts WHERE ip=${ip}`;
  await createSession({ id: Number(user.id), email: String(user.email) });
  redirect('/admin');
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect('/admin');
}
