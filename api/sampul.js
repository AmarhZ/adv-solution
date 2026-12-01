import { sql } from '../lib/db.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const id = Number(req.query.id);
  if (!Number.isInteger(id)) return res.status(400).end();
  const [p] = await sql`SELECT cover FROM publications WHERE id=${id}`;
  if (!p || !p.cover) return res.status(404).end();
  res.setHeader('Content-Type', 'image/jpeg');
  // URL memakai ?v=waktu-ubah, jadi aman di-cache lama
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.end(Buffer.from(p.cover, 'base64'));
}
