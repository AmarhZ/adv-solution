import type { InfoCategory, ServiceColor } from '@/types';

export const INFO_ANCHORS: Record<InfoCategory, string> = {
  'Informasi Berkala': 'berkala',
  'Informasi Serta Merta': 'sertamerta',
  'Informasi Setiap Saat': 'setiapsaat',
  Kebijakan: 'kebijakan',
};
export const SERVICE_CSS: Record<ServiceColor, string> = { biru: 'var(--vega)', ungu: 'var(--deneb)', emas: 'var(--altair)', hijau: '#7cf0c2' };
export const PROFIL_TABS = ['perusahaan', 'visi', 'struktur', 'tupoksi'] as const;
export type ProfilTab = (typeof PROFIL_TABS)[number];
export const PAGE_SIZE = 6;
