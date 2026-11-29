import { sql } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
export default async function handler(req, res) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method === 'GET') {
    const items = await sql`SELECT id, name, email, body, created_at FROM messages ORDER BY created_at DESC LIMIT 200`;
    return res.json({ items });
  }
  if (req.method === 'DELETE') {
    await sql`DELETE FROM messages WHERE id=${Number(req.query.id)}`;
    return res.json({ ok: true });
  }
  res.status(405).end();
}
