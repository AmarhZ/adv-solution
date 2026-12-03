'use server';

import { sql, type Row } from '@/lib/db';
import { clientIp } from '@/lib/auth';
import { contactSchema, formToObject } from '@/lib/validators';

export interface ContactValues { nama: string; email: string; pesan: string }
export type ContactState =
  | { status: 'idle' }
  | { status: 'ok' }
  | { status: 'error'; code: 'invalid' | 'rate' | 'fail'; values: ContactValues };

export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = formToObject(formData);
  if (raw.website) return { status: 'ok' }; // jebakan bot (honeypot)
  const parsed = contactSchema.safeParse(raw);
  const values: ContactValues = { nama: raw.nama ?? '', email: raw.email ?? '', pesan: raw.pesan ?? '' };
  if (!parsed.success) return { status: 'error', code: 'invalid', values };
  const { nama, email, pesan } = parsed.data;
  try {
    const ip = await clientIp();
    const [{ n }] = (await sql`SELECT count(*)::int AS n FROM messages WHERE ip=${ip} AND created_at > now() - interval '1 hour'`) as Row[];
    if (Number(n) >= 5) return { status: 'error', code: 'rate', values };
    await sql`INSERT INTO messages (name, email, body, ip) VALUES (${nama}, ${email}, ${pesan}, ${ip})`;
    return { status: 'ok' };
  } catch {
    return { status: 'error', code: 'fail', values };
  }
}
