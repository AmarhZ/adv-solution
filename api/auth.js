import bcrypt from 'bcryptjs';
import { sql } from '../lib/db.js';
import { issue, clear, me, ipOf } from '../lib/auth.js';
const DUMMY = bcrypt.hashSync('dummy-password', 10);
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const u = await me(req);
    return u ? res.json({ email: u.email }) : res.status(401).json({ error: 'Belum masuk' });
  }
  if (req.method === 'DELETE') { clear(res); return res.json({ ok: true }); }
  if (req.method !== 'POST') return res.status(405).end();
  const ip = ipOf(req);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM login_attempts WHERE ip=${ip} AND at > now() - interval '15 minutes'`;
  if (n >= 5) return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' });
  const { email = '', password = '' } = req.body || {};
  const [u] = await sql`SELECT id, email, password_hash FROM admins WHERE email=${String(email).toLowerCase().trim()}`;
  const ok = await bcrypt.compare(String(password), u ? u.password_hash : DUMMY);
  if (!u || !ok) {
    await sql`INSERT INTO login_attempts (ip) VALUES (${ip})`;
    return res.status(401).json({ error: 'Email atau kata sandi salah' });
  }
  await sql`DELETE FROM login_attempts WHERE ip=${ip}`;
  await issue(res, u);
  res.json({ email: u.email });
}
