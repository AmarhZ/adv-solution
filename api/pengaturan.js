import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
const FIELDS = { alamat: 300, email: 150, telepon: 40, jam: 100, peta: 700, instagram: 200, facebook: 200, x: 200, youtube: 200, linkedin: 200, tiktok: 200 };
const SOCIAL = ['instagram', 'facebook', 'x', 'youtube', 'linkedin', 'tiktok'];
function clean(b = {}) {
  const out = {};
  for (const [k, max] of Object.entries(FIELDS)) {
    let v = String(b[k] || '').trim();
    if (k === 'peta') { const m = /src="([^"]+)"/.exec(v); if (m) v = m[1]; }
    v = v.slice(0, max);
    if (v) {
      if (k === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return { error: 'Format email tidak valid' };
      if (k === 'telepon' && !/^[+\d()\-\s]{5,40}$/.test(v)) return { error: 'Telepon hanya boleh berisi angka, spasi, +, - dan tanda kurung' };
      if (SOCIAL.includes(k)) {
        try { if (!/^https?:$/.test(new URL(v).protocol)) throw 0; } catch { return { error: `Tautan ${k} harus diawali http:// atau https://` }; }
      }
      if (k === 'peta' && !v.startsWith('https://www.google.com/maps/embed')) return { error: 'Tautan peta harus berupa embed Google Maps (https://www.google.com/maps/embed…)' };
    }
    out[k] = v;
  }
  return { v: out };
}
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const rows = await sql`SELECT key, value FROM site_settings`;
    const o = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, '']));
    rows.forEach((r) => { if (r.key in o) o[r.key] = r.value; });
    return res.json(o);
  }
  if (req.method !== 'PUT') return res.status(405).end();
  if (!(await requireAdmin(req, res))) return;
  const { error, v } = clean(req.body);
  if (error) return res.status(400).json({ error });
  const keys = Object.keys(v), vals = Object.values(v);
  await sql`INSERT INTO site_settings (key, value) SELECT * FROM unnest(${keys}::text[], ${vals}::text[]) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  res.json({ ok: true });
}
