import { sql } from '../lib/db.js';
import { requireAdmin, me } from '../lib/auth.js';
const COLORS = ['biru', 'ungu', 'emas', 'hijau'];
const MAX_COVER = 700000;
function parseCover(c) {
  const raw = String(c).replace(/^data:image\/jpeg;base64,/, '');
  if (raw.length > MAX_COVER || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || !raw.startsWith('/9j/')) return null;
  return raw;
}
const lines = (t, max) => String(t || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 12).join('\n').slice(0, max);
function clean(s = {}) {
  const t = String(s.t || '').trim().slice(0, 120);
  if (t.length < 3) return { error: 'Nama layanan minimal 3 karakter' };
  return { v: {
    t, d: String(s.d || '').trim().slice(0, 400), r: String(s.r || '').trim().slice(0, 100),
    c: COLORS.includes(s.c) ? s.c : COLORS[0], o: Math.max(0, Math.min(9999, parseInt(s.o, 10) || 0)),
    p: s.p !== false, b: String(s.b || '').slice(0, 5000), f: lines(s.f, 1500), st: lines(s.st, 1500),
    du: String(s.du || '').trim().slice(0, 60),
  } };
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.id !== undefined) {
      const id = Number(req.query.id);
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID tidak valid' });
      const admin = !!(await me(req));
      const [x] = await sql`SELECT id, title AS t, description AS d, color AS c, price_note AS r, body AS b, features AS f, steps AS st, duration AS du, (cover <> '') AS hc, extract(epoch from updated_at)::bigint AS v FROM services WHERE id=${id} AND (published OR ${admin}::boolean)`;
      return x ? res.json(x) : res.status(404).json({ error: 'Layanan tidak ditemukan' });
    }
    if (req.query.all) {
      if (!(await requireAdmin(req, res))) return;
      const items = await sql`SELECT id, title AS t, description AS d, color AS c, price_note AS r, sort_order AS o, published AS p, body AS b, features AS f, steps AS st, duration AS du, (cover <> '') AS hc, extract(epoch from updated_at)::bigint AS v FROM services ORDER BY sort_order, id`;
      return res.json({ items });
    }
    const items = await sql`SELECT id, title AS t, description AS d, color AS c, price_note AS r, (cover <> '') AS hc, extract(epoch from updated_at)::bigint AS v FROM services WHERE published ORDER BY sort_order, id`;
    return res.json({ items });
  }
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'POST' || req.method === 'PUT') {
    const { error, v } = clean(req.body);
    if (error) return res.status(400).json({ error });
    const hasI = typeof (req.body || {}).i === 'string';
    let cv = '';
    if (hasI && req.body.i) {
      cv = parseCover(req.body.i);
      if (cv === null) return res.status(400).json({ error: 'Gambar tidak valid atau terlalu besar' });
    }
    if (req.method === 'POST') {
      await sql`INSERT INTO services (title, description, color, price_note, sort_order, published, body, features, steps, duration, cover) VALUES (${v.t}, ${v.d}, ${v.c}, ${v.r}, ${v.o}, ${v.p}, ${v.b}, ${v.f}, ${v.st}, ${v.du}, ${cv})`;
      return res.status(201).json({ ok: true });
    }
    const rows = await sql`UPDATE services SET title=${v.t}, description=${v.d}, color=${v.c}, price_note=${v.r}, sort_order=${v.o}, published=${v.p}, body=${v.b}, features=${v.f}, steps=${v.st}, duration=${v.du},
      cover = CASE WHEN ${hasI}::boolean THEN ${cv}::text ELSE cover END, updated_at=now() WHERE id=${Number(req.query.id)} RETURNING id`;
    if (!rows.length) return res.status(404).json({ error: 'Layanan tidak ditemukan' });
    return res.json({ ok: true });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM services WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
