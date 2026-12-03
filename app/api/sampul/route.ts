import { type NextRequest } from 'next/server';
import { sql, type Row } from '@/lib/db';

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!Number.isInteger(id)) return new Response(null, { status: 400 });
  const rows = (req.nextUrl.searchParams.get('t') === 'layanan'
    ? await sql`SELECT cover FROM services WHERE id=${id}`
    : await sql`SELECT cover FROM publications WHERE id=${id}`) as Row[];
  const cover = String(rows[0]?.cover ?? '');
  if (!cover) return new Response(null, { status: 404 });
  return new Response(Buffer.from(cover, 'base64'), {
    headers: {
      'Content-Type': 'image/jpeg',
      // URL memakai ?v=waktu-ubah, jadi aman di-cache lama
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
