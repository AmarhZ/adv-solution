import { cookies, headers } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';

const COOKIE = 'adv_session';
const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET harus diisi (minimal 32 karakter)');
  return new TextEncoder().encode(s);
};

export interface Session {
  id: number;
  email: string;
}

export async function createSession(user: Session): Promise<void> {
  const token = await new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setExpirationTime('8h')
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: Number(payload.sub), email: String(payload.email) };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<Session> {
  const s = await getSession();
  if (!s) throw new Error('Belum masuk');
  return s;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}
