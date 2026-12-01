import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
const CATS = ['Berita', 'Artikel', 'Pengumuman'];
const MAX_COVER = 700000; // karakter base64 (~500 KB)
function parseCover(c) {
  const raw = String(c).replace(/^data:image\/jpeg;base64,/, '');
  if (raw.length > MAX_COVER || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || !raw.startsWith('/9j/')) return null;
  return raw;
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.id !== undefined) {
      const id = Number(req.query.id);
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID tidak valid' });
      const [p] = await sql`SELECT id, title AS t, category AS k, body AS b, created_at AS d, (cover <> '') AS hc, extract(epoch from updated_at)::bigint AS v FROM publications WHERE id=${id}`;
      return p ? res.json(p) : res.status(404).json({ error: 'Artikel tidak ditemukan' });
    }
    const items = await sql`SELECT id, title AS t, category AS k, left(body, 160) AS x, created_at AS d, (cover <> '') AS hc, extract(epoch from updated_at)::bigint AS v FROM publications ORDER BY created_at DESC LIMIT 100`;
    return res.json({ items });
  }
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'POST' || req.method === 'PUT') {
    const src = req.body || {};
    const t = String(src.t || '').trim().slice(0, 200);
    const k = CATS.includes(src.k) ? src.k : 'Berita';
    const b = String(src.b || '').slice(0, 20000);
    if (t.length < 3) return res.status(400).json({ error: 'Judul terlalu pendek (minimal 3 karakter)' });
    // c: tidak dikirim = sampul tidak berubah, '' = hapus, data URL JPEG = ganti
    const hasC = typeof src.c === 'string';
    let cv = '';
    if (hasC && src.c) {
      cv = parseCover(src.c);
      if (cv === null) return res.status(400).json({ error: 'Gambar sampul tidak valid atau terlalu besar' });
    }
    if (req.method === 'POST') {
      await sql`INSERT INTO publications (title, category, body, cover) VALUES (${t}, ${k}, ${b}, ${cv})`;
      return res.status(201).json({ ok: true });
    }
    const rows = await sql`UPDATE publications SET title=${t}, category=${k}, body=${b},
      cover = CASE WHEN ${hasC}::boolean THEN ${cv}::text ELSE cover END, updated_at = now()
      WHERE id=${Number(req.query.id)} RETURNING id`;
    if (!rows.length) return res.status(404).json({ error: 'Publikasi tidak ditemukan' });
    return res.json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM publications WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
