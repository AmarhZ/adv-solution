import { SignJWT, jwtVerify } from 'jose';
const key = () => new TextEncoder().encode(process.env.JWT_SECRET);
const base = 'HttpOnly; Secure; SameSite=Strict; Path=/';
export async function issue(res, user) {
  const t = await new SignJWT({ email: user.email }).setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id)).setExpirationTime('8h').sign(key());
  res.setHeader('Set-Cookie', `adv_session=${t}; ${base}; Max-Age=28800`);
}
export const clear = (res) => res.setHeader('Set-Cookie', `adv_session=; ${base}; Max-Age=0`);
export async function me(req) {
  const m = (req.headers.cookie || '').match(/(?:^|; )adv_session=([^;]+)/);
  if (!m) return null;
  try { return (await jwtVerify(m[1], key())).payload; } catch { return null; }
}
export async function requireAdmin(req, res) {
  const u = await me(req);
  if (!u) res.status(401).json({ error: 'Belum masuk' });
  return u;
}
export const ipOf = (req) => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
