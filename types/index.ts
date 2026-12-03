export type Locale = 'id' | 'en';

export const PUB_CATEGORIES = ['Berita', 'Artikel', 'Pengumuman'] as const;
export type PubCategory = (typeof PUB_CATEGORIES)[number];

export const INFO_CATEGORIES = ['Informasi Berkala', 'Informasi Serta Merta', 'Informasi Setiap Saat', 'Kebijakan'] as const;
export type InfoCategory = (typeof INFO_CATEGORIES)[number];

export const SERVICE_COLORS = ['biru', 'ungu', 'emas', 'hijau'] as const;
export type ServiceColor = (typeof SERVICE_COLORS)[number];

export interface Publication {
  id: number;
  title: string;
  titleEn: string;
  category: PubCategory;
  body: string;
  bodyEn: string;
  createdAt: string;
  hasCover: boolean;
  version: number;
}
export interface PublicationListItem extends Omit<Publication, 'body' | 'bodyEn'> {
  excerpt: string;
  excerptEn: string;
}
export interface InfoItem {
  id: number;
  title: string;
  titleEn: string;
  category: InfoCategory;
  description: string;
  descriptionEn: string;
  url: string;
  sortOrder: number;
  published: boolean;
  updatedAt: string;
}
export interface Service {
  id: number;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  color: ServiceColor;
  priceNote: string;
  priceNoteEn: string;
  body: string;
  bodyEn: string;
  features: string;
  featuresEn: string;
  steps: string;
  stepsEn: string;
  duration: string;
  durationEn: string;
  sortOrder: number;
  published: boolean;
  hasCover: boolean;
  version: number;
}
export interface Message {
  id: number;
  name: string;
  email: string;
  body: string;
  createdAt: string;
}
export const SETTING_KEYS = ['alamat', 'email', 'telepon', 'jam', 'jamEn', 'peta', 'instagram', 'facebook', 'x', 'youtube', 'linkedin', 'tiktok'] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
export type Settings = Record<SettingKey, string>;
