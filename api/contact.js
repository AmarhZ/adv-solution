import { sql } from '../lib/db.js';
import { ipOf } from '../lib/auth.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // jebakan bot (honeypot)
  const name = String(b.nama || '').trim().slice(0, 100);
  const email = String(b.email || '').trim().slice(0, 150);
  const body = String(b.pesan || '').trim().slice(0, 2000);
  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || body.length < 10)
    return res.status(400).json({ error: 'Periksa kembali isian Anda. Pesan minimal 10 karakter.' });
  const ip = ipOf(req);
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM messages WHERE ip=${ip} AND created_at > now() - interval '1 hour'`;
  if (n >= 5) return res.status(429).json({ error: 'Terlalu banyak pesan. Coba lagi nanti.' });
  await sql`INSERT INTO messages (name, email, body, ip) VALUES (${name}, ${email}, ${body}, ${ip})`;
  res.status(201).json({ ok: true });
}
