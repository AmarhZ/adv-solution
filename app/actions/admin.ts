'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { formToObject, infoSchema, parseCover, publicationSchema, serviceSchema, settingsSchema } from '@/lib/validators';
import type { ZodType } from 'zod';

export type Result = { ok: true } | { ok: false; error: string };
const done = (): Result => { revalidatePath('/admin'); return { ok: true }; };
const fail = (error: string): Result => ({ ok: false, error });

async function guard(fn: () => Promise<Result>): Promise<Result> {
  try {
    await requireAdmin();
    return await fn();
  } catch (e) {
    return fail(e instanceof Error && e.message === 'Belum masuk' ? 'Sesi berakhir, silakan masuk lagi' : 'Terjadi kesalahan, coba lagi');
  }
}

function parse<S extends ZodType>(schema: S, fd: FormData): { data: ReturnType<S['parse']> } | { error: string } {
  const r = schema.safeParse(formToObject(fd));
  return r.success ? { data: r.data as ReturnType<S['parse']> } : { error: r.error.issues[0]?.message ?? 'Data tidak valid' };
}

/* ---------- Publikasi ---------- */
export async function savePublication(id: number | null, fd: FormData): Promise<Result> {
  return guard(async () => {
    const p = parse(publicationSchema, fd);
    if ('error' in p) return fail(p.error);
    const c = parseCover(fd.get('cover') as string | null ?? undefined);
    if ('error' in c) return fail(c.error);
    const v = p.data;
    if (id === null) {
      await sql`INSERT INTO publications (title, title_en, category, body, body_en, cover) VALUES (${v.title}, ${v.titleEn}, ${v.category}, ${v.body}, ${v.bodyEn}, ${c.data})`;
    } else {
      await sql`UPDATE publications SET title=${v.title}, title_en=${v.titleEn}, category=${v.category}, body=${v.body}, body_en=${v.bodyEn},
        cover = CASE WHEN ${c.change}::boolean THEN ${c.data}::text ELSE cover END, updated_at=now() WHERE id=${id}`;
    }
    return done();
  });
}
export async function deletePublication(id: number): Promise<Result> {
  return guard(async () => { await sql`DELETE FROM publications WHERE id=${id}`; return done(); });
}

/* ---------- Informasi Publik ---------- */
export async function saveInfo(id: number | null, fd: FormData): Promise<Result> {
  return guard(async () => {
    const p = parse(infoSchema, fd);
    if ('error' in p) return fail(p.error);
    const v = p.data;
    if (id === null) {
      await sql`INSERT INTO public_info (title, title_en, description, description_en, category, url, sort_order, published) VALUES (${v.title}, ${v.titleEn}, ${v.description}, ${v.descriptionEn}, ${v.category}, ${v.url}, ${v.sortOrder}, ${v.published})`;
    } else {
      await sql`UPDATE public_info SET title=${v.title}, title_en=${v.titleEn}, description=${v.description}, description_en=${v.descriptionEn}, category=${v.category}, url=${v.url}, sort_order=${v.sortOrder}, published=${v.published}, updated_at=now() WHERE id=${id}`;
    }
    return done();
  });
}
export async function toggleInfo(id: number, published: boolean): Promise<Result> {
  return guard(async () => { await sql`UPDATE public_info SET published=${published}, updated_at=now() WHERE id=${id}`; return done(); });
}
export async function deleteInfo(id: number): Promise<Result> {
  return guard(async () => { await sql`DELETE FROM public_info WHERE id=${id}`; return done(); });
}

/* ---------- Layanan ---------- */
export async function saveService(id: number | null, fd: FormData): Promise<Result> {
  return guard(async () => {
    const p = parse(serviceSchema, fd);
    if ('error' in p) return fail(p.error);
    const c = parseCover(fd.get('cover') as string | null ?? undefined);
    if ('error' in c) return fail(c.error);
    const v = p.data;
    if (id === null) {
      await sql`INSERT INTO services (title, title_en, description, description_en, color, price_note, price_note_en, sort_order, published, body, body_en, features, features_en, steps, steps_en, duration, duration_en, cover)
        VALUES (${v.title}, ${v.titleEn}, ${v.description}, ${v.descriptionEn}, ${v.color}, ${v.priceNote}, ${v.priceNoteEn}, ${v.sortOrder}, ${v.published}, ${v.body}, ${v.bodyEn}, ${v.features}, ${v.featuresEn}, ${v.steps}, ${v.stepsEn}, ${v.duration}, ${v.durationEn}, ${c.data})`;
    } else {
      await sql`UPDATE services SET title=${v.title}, title_en=${v.titleEn}, description=${v.description}, description_en=${v.descriptionEn}, color=${v.color}, price_note=${v.priceNote}, price_note_en=${v.priceNoteEn},
        sort_order=${v.sortOrder}, published=${v.published}, body=${v.body}, body_en=${v.bodyEn}, features=${v.features}, features_en=${v.featuresEn}, steps=${v.steps}, steps_en=${v.stepsEn}, duration=${v.duration}, duration_en=${v.durationEn},
        cover = CASE WHEN ${c.change}::boolean THEN ${c.data}::text ELSE cover END, updated_at=now() WHERE id=${id}`;
    }
    return done();
  });
}
export async function toggleService(id: number, published: boolean): Promise<Result> {
  return guard(async () => { await sql`UPDATE services SET published=${published}, updated_at=now() WHERE id=${id}`; return done(); });
}
export async function deleteService(id: number): Promise<Result> {
  return guard(async () => { await sql`DELETE FROM services WHERE id=${id}`; return done(); });
}

/* ---------- Pesan & Pengaturan ---------- */
export async function deleteMessage(id: number): Promise<Result> {
  return guard(async () => { await sql`DELETE FROM messages WHERE id=${id}`; return done(); });
}

export async function saveSettings(fd: FormData): Promise<Result> {
  return guard(async () => {
    const p = parse(settingsSchema, fd);
    if ('error' in p) return fail(p.error);
    const entries = Object.entries(p.data as Record<string, string>).map(([k, v]) => [k === 'jamEn' ? 'jam_en' : k, v] as const);
    await sql`INSERT INTO site_settings (key, value) SELECT * FROM unnest(${entries.map(([k]) => k)}::text[], ${entries.map(([, v]) => v)}::text[])
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    revalidatePath('/', 'layout');
    return done();
  });
}
