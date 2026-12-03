import { sql, iso, type Row } from './db';
import { SETTING_KEYS, type InfoItem, type Message, type Publication, type PublicationListItem, type Service, type Settings } from '@/types';

const num = (v: unknown) => Number(v ?? 0);

/* ---------- Pengaturan ---------- */
export async function getSettings(): Promise<Settings> {
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ''])) as Settings;
  try {
    const rows = (await sql`SELECT key, value FROM site_settings`) as Row[];
    for (const r of rows) {
      const k = r.key === 'jam_en' ? 'jamEn' : String(r.key);
      if ((SETTING_KEYS as readonly string[]).includes(k)) out[k as keyof Settings] = String(r.value);
    }
  } catch {
    /* tabel belum dibuat: tampilkan footer tanpa data */
  }
  return out;
}

/* ---------- Publikasi ---------- */
const likeEscape = (s: string) => s.replace(/[\\%_]/g, '\\$&');

const mapPubItem = (r: Row): PublicationListItem => ({
  id: num(r.id), title: String(r.title), titleEn: String(r.titleEn), category: r.category as PublicationListItem['category'],
  excerpt: String(r.excerpt), excerptEn: String(r.excerptEn), createdAt: iso(r.createdAt), hasCover: Boolean(r.hasCover), version: num(r.version),
});

export interface PubQuery { q: string; category: string; page: number; pageSize: number }
export interface PubResult { items: PublicationListItem[]; total: number; counts: Record<string, number> }

export async function getPublications({ q, category, page, pageSize }: PubQuery): Promise<PubResult> {
  const pattern = `%${likeEscape(q)}%`;
  const offset = (page - 1) * pageSize;
  const [items, totals, counts] = await Promise.all([
    sql`SELECT id, title, title_en AS "titleEn", category, left(body, 160) AS excerpt, left(body_en, 160) AS "excerptEn", created_at AS "createdAt", (cover <> '') AS "hasCover", extract(epoch from updated_at)::bigint AS version
        FROM publications
        WHERE (${q} = '' OR title ILIKE ${pattern} OR title_en ILIKE ${pattern} OR body ILIKE ${pattern} OR body_en ILIKE ${pattern})
          AND (${category} = '' OR category = ${category})
        ORDER BY created_at DESC, id DESC LIMIT ${pageSize} OFFSET ${offset}`,
    sql`SELECT count(*)::int AS n FROM publications
        WHERE (${q} = '' OR title ILIKE ${pattern} OR title_en ILIKE ${pattern} OR body ILIKE ${pattern} OR body_en ILIKE ${pattern})
          AND (${category} = '' OR category = ${category})`,
    sql`SELECT category, count(*)::int AS n FROM publications
        WHERE (${q} = '' OR title ILIKE ${pattern} OR title_en ILIKE ${pattern} OR body ILIKE ${pattern} OR body_en ILIKE ${pattern})
        GROUP BY category`,
  ]);
  return {
    items: (items as Row[]).map(mapPubItem),
    total: num((totals as Row[])[0]?.n),
    counts: Object.fromEntries((counts as Row[]).map((r) => [String(r.category), num(r.n)])),
  };
}

const mapPub = (r: Row): Publication => ({
  id: num(r.id), title: String(r.title), titleEn: String(r.titleEn), category: r.category as Publication['category'],
  body: String(r.body), bodyEn: String(r.bodyEn), createdAt: iso(r.createdAt), hasCover: Boolean(r.hasCover), version: num(r.version),
});

export async function getPublication(id: number): Promise<Publication | null> {
  const rows = (await sql`SELECT id, title, title_en AS "titleEn", category, body, body_en AS "bodyEn", created_at AS "createdAt", (cover <> '') AS "hasCover", extract(epoch from updated_at)::bigint AS version FROM publications WHERE id=${id}`) as Row[];
  return rows[0] ? mapPub(rows[0]) : null;
}

export async function getAdminPublications(): Promise<Publication[]> {
  const rows = (await sql`SELECT id, title, title_en AS "titleEn", category, body, body_en AS "bodyEn", created_at AS "createdAt", (cover <> '') AS "hasCover", extract(epoch from updated_at)::bigint AS version FROM publications ORDER BY created_at DESC, id DESC LIMIT 300`) as Row[];
  return rows.map(mapPub);
}

/* ---------- Informasi Publik ---------- */
const mapInfo = (r: Row): InfoItem => ({
  id: num(r.id), title: String(r.title), titleEn: String(r.titleEn), category: r.category as InfoItem['category'],
  description: String(r.description), descriptionEn: String(r.descriptionEn), url: String(r.url),
  sortOrder: num(r.sortOrder), published: Boolean(r.published), updatedAt: iso(r.updatedAt),
});

export async function getInfo(includeHidden = false): Promise<InfoItem[]> {
  const rows = (await sql`SELECT id, title, title_en AS "titleEn", category, description, description_en AS "descriptionEn", url, sort_order AS "sortOrder", published, updated_at AS "updatedAt"
    FROM public_info WHERE (published OR ${includeHidden}::boolean) ORDER BY sort_order, id`) as Row[];
  return rows.map(mapInfo);
}

/* ---------- Layanan ---------- */
const mapService = (r: Row): Service => ({
  id: num(r.id), title: String(r.title), titleEn: String(r.titleEn), description: String(r.description), descriptionEn: String(r.descriptionEn),
  color: r.color as Service['color'], priceNote: String(r.priceNote), priceNoteEn: String(r.priceNoteEn),
  body: String(r.body), bodyEn: String(r.bodyEn), features: String(r.features), featuresEn: String(r.featuresEn),
  steps: String(r.steps), stepsEn: String(r.stepsEn), duration: String(r.duration), durationEn: String(r.durationEn),
  sortOrder: num(r.sortOrder), published: Boolean(r.published), hasCover: Boolean(r.hasCover), version: num(r.version),
});

export async function getServices(includeHidden = false): Promise<Service[]> {
  const rows = (await sql`SELECT id, title, title_en AS "titleEn", description, description_en AS "descriptionEn", color, price_note AS "priceNote", price_note_en AS "priceNoteEn",
      body, body_en AS "bodyEn", features, features_en AS "featuresEn", steps, steps_en AS "stepsEn", duration, duration_en AS "durationEn",
      sort_order AS "sortOrder", published, (cover <> '') AS "hasCover", extract(epoch from updated_at)::bigint AS version
    FROM services WHERE (published OR ${includeHidden}::boolean) ORDER BY sort_order, id`) as Row[];
  return rows.map(mapService);
}

export async function getService(id: number): Promise<Service | null> {
  return (await getServices()).find((s) => s.id === id) ?? null;
}

/* ---------- Pesan ---------- */
export async function getMessages(): Promise<Message[]> {
  const rows = (await sql`SELECT id, name, email, body, created_at AS "createdAt" FROM messages ORDER BY created_at DESC LIMIT 200`) as Row[];
  return rows.map((r) => ({ id: num(r.id), name: String(r.name), email: String(r.email), body: String(r.body), createdAt: iso(r.createdAt) }));
}
