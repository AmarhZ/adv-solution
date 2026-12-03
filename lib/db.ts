import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let client: NeonQueryFunction<false, false> | undefined;

/** Koneksi dibuat malas (lazy) supaya `next build` tidak gagal bila DATABASE_URL belum ada. */
export const sql = ((strings: TemplateStringsArray, ...values: unknown[]) => {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL belum diisi');
  client ??= neon(url);
  return client(strings, ...values);
}) as NeonQueryFunction<false, false>;

export type Row = Record<string, unknown>;
export const iso = (v: unknown): string => new Date(v as string | Date).toISOString();
