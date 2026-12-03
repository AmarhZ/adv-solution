import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Gambar sampul dikirim sebagai data URL (≤ ~700 KB) lewat Server Action
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
};
export default config;
