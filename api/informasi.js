import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
const CATS = ['Informasi Berkala', 'Informasi Serta Merta', 'Informasi Setiap Saat', 'Kebijakan'];
function clean(s = {}) {
  const t = String(s.t || '').trim().slice(0, 150);
  const d = String(s.d || '').trim().slice(0, 500);
  const u = String(s.u || '').trim().slice(0, 500);
  const k = CATS.includes(s.k) ? s.k : CATS[0];
  const o = Math.max(0, Math.min(9999, parseInt(s.o, 10) || 0));
  if (t.length < 3) return { error: 'Judul minimal 3 karakter' };
  if (u) {
    try { if (!/^https?:$/.test(new URL(u).protocol)) throw 0; }
    catch { return { error: 'Tautan harus diawali http:// atau https://' }; }
  }
  return { v: { t, d, u, k, o, p: s.p !== false } };
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.all) {
      if (!(await requireAdmin(req, res))) return;
      const items = await sql`SELECT id, title AS t, category AS k, description AS d, url AS u, sort_order AS o, published AS p, updated_at AS m FROM public_info ORDER BY sort_order, id`;
      return res.json({ items });
    }
    const items = await sql`SELECT id, title AS t, category AS k, description AS d, url AS u, sort_order AS o, published AS p, updated_at AS m FROM public_info WHERE published ORDER BY sort_order, id`;
    return res.json({ items });
  }
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'POST' || req.method === 'PUT') {
    const { error, v } = clean(req.body);
    if (error) return res.status(400).json({ error });
    if (req.method === 'POST') {
      await sql`INSERT INTO public_info (title, description, category, url, sort_order, published) VALUES (${v.t}, ${v.d}, ${v.k}, ${v.u}, ${v.o}, ${v.p})`;
      return res.status(201).json({ ok: true });
    }
    const rows = await sql`UPDATE public_info SET title=${v.t}, description=${v.d}, category=${v.k}, url=${v.u}, sort_order=${v.o}, published=${v.p}, updated_at=now() WHERE id=${Number(req.query.id)} RETURNING id`;
    if (!rows.length) return res.status(404).json({ error: 'Data tidak ditemukan' });
    return res.json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM public_info WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
