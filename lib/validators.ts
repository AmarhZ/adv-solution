import { z } from 'zod';
import { INFO_CATEGORIES, PUB_CATEGORIES, SERVICE_COLORS } from '@/types';

/** Ambil semua isian FormData sebagai objek string (checkbox 'on' → 'on'). */
export function formToObject(fd: FormData): Record<string, string> {
  const o: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === 'string') o[k] = v;
  return o;
}

const text = (max: number) => z.string().trim().max(max).default('');
const order = z.coerce.number().int().min(0).max(9999).catch(0);
const lines = (max: number) =>
  z.string().default('').transform((s) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 12).join('\n').slice(0, max));
const checked = z.string().optional().transform((v) => v === 'on' || v === 'true');

/** Gambar sampul: JPEG base64 (data URL). Tidak ada = tidak berubah, '' = hapus. */
export const MAX_COVER = 700_000;
export function parseCover(value: string | undefined): { change: boolean; data: string } | { error: string } {
  if (value === undefined) return { change: false, data: '' };
  if (value === '') return { change: true, data: '' };
  const raw = value.replace(/^data:image\/jpeg;base64,/, '');
  if (raw.length > MAX_COVER || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || !raw.startsWith('/9j/')) return { error: 'Gambar sampul tidak valid atau terlalu besar' };
  return { change: true, data: raw };
}

export const contactSchema = z.object({
  nama: z.string().trim().min(2).max(100),
  email: z.string().trim().max(150).regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
  pesan: z.string().trim().min(10).max(2000),
});

export const publicationSchema = z.object({
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(200),
  titleEn: text(200),
  category: z.enum(PUB_CATEGORIES).catch('Berita'),
  body: z.string().max(20000).default(''),
  bodyEn: z.string().max(20000).default(''),
});

export const infoSchema = z.object({
  title: z.string().trim().min(3, 'Judul minimal 3 karakter').max(150),
  titleEn: text(150),
  category: z.enum(INFO_CATEGORIES).catch(INFO_CATEGORIES[0]),
  description: text(500),
  descriptionEn: text(500),
  url: z.string().trim().max(500).default('').refine((u) => {
    if (!u) return true;
    try { return /^https?:$/.test(new URL(u).protocol); } catch { return false; }
  }, 'Tautan harus diawali http:// atau https://'),
  sortOrder: order,
  published: checked,
});

export const serviceSchema = z.object({
  title: z.string().trim().min(3, 'Nama layanan minimal 3 karakter').max(120),
  titleEn: text(120),
  description: text(400),
  descriptionEn: text(400),
  color: z.enum(SERVICE_COLORS).catch('biru'),
  priceNote: text(100),
  priceNoteEn: text(100),
  duration: text(60),
  durationEn: text(60),
  body: z.string().max(5000).default(''),
  bodyEn: z.string().max(5000).default(''),
  features: lines(1500),
  featuresEn: lines(1500),
  steps: lines(1500),
  stepsEn: lines(1500),
  sortOrder: order,
  published: checked,
});

const social = z.string().trim().max(200).default('').refine((u) => {
  if (!u) return true;
  try { return /^https?:$/.test(new URL(u).protocol); } catch { return false; }
}, 'Tautan media sosial harus diawali http:// atau https://');

export const settingsSchema = z.object({
  alamat: text(300),
  email: z.string().trim().max(150).default('').refine((v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Format email tidak valid'),
  telepon: z.string().trim().max(40).default('').refine((v) => !v || /^[+\d()\-\s]{5,40}$/.test(v), 'Telepon hanya boleh berisi angka, spasi, +, - dan tanda kurung'),
  jam: text(100),
  jamEn: text(100),
  peta: z.string().trim().default('').transform((v) => /src="([^"]+)"/.exec(v)?.[1] ?? v).refine((v) => !v || (v.length <= 700 && v.startsWith('https://www.google.com/maps/embed')), 'Tautan peta harus berupa embed Google Maps (https://www.google.com/maps/embed…)'),
  instagram: social, facebook: social, x: social, youtube: social, linkedin: social, tiktok: social,
});
