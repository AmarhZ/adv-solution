import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
const CATS = ['Berita', 'Artikel', 'Pengumuman'];
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const items = await sql`SELECT id, title AS t, category AS k FROM publications ORDER BY created_at DESC LIMIT 100`;
    return res.json({ items });
  }
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'POST') {
    const t = String((req.body || {}).t || '').trim().slice(0, 200);
    const k = CATS.includes((req.body || {}).k) ? req.body.k : 'Berita';
    if (t.length < 3) return res.status(400).json({ error: 'Judul terlalu pendek' });
    await sql`INSERT INTO publications (title, category) VALUES (${t}, ${k})`;
    return res.status(201).json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM publications WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
