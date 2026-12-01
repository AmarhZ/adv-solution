import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
const COLORS = ['biru', 'ungu', 'emas', 'hijau'];
function clean(s = {}) {
  const t = String(s.t || '').trim().slice(0, 120);
  const d = String(s.d || '').trim().slice(0, 400);
  const r = String(s.r || '').trim().slice(0, 100);
  const c = COLORS.includes(s.c) ? s.c : COLORS[0];
  const o = Math.max(0, Math.min(9999, parseInt(s.o, 10) || 0));
  if (t.length < 3) return { error: 'Nama layanan minimal 3 karakter' };
  return { v: { t, d, r, c, o, p: s.p !== false } };
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.all) {
      if (!(await requireAdmin(req, res))) return;
      const items = await sql`SELECT id, title AS t, description AS d, color AS c, price_note AS r, sort_order AS o, published AS p FROM services ORDER BY sort_order, id`;
      return res.json({ items });
    }
    const items = await sql`SELECT id, title AS t, description AS d, color AS c, price_note AS r, sort_order AS o, published AS p FROM services WHERE published ORDER BY sort_order, id`;
    return res.json({ items });
  }
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'POST' || req.method === 'PUT') {
    const { error, v } = clean(req.body);
    if (error) return res.status(400).json({ error });
    if (req.method === 'POST') {
      await sql`INSERT INTO services (title, description, color, price_note, sort_order, published) VALUES (${v.t}, ${v.d}, ${v.c}, ${v.r}, ${v.o}, ${v.p})`;
      return res.status(201).json({ ok: true });
    }
    const rows = await sql`UPDATE services SET title=${v.t}, description=${v.d}, color=${v.c}, price_note=${v.r}, sort_order=${v.o}, published=${v.p}, updated_at=now() WHERE id=${Number(req.query.id)} RETURNING id`;
    if (!rows.length) return res.status(404).json({ error: 'Layanan tidak ditemukan' });
    return res.json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM services WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
