# ADV Solution (Next.js 16 + TypeScript)

Website perusahaan ADV Solution (Altair Deneb Vega): latar 3D Segitiga Musim Panas, dua bahasa (ID/EN), panel admin,
penyimpanan di Neon Postgres, siap deploy ke Vercel.

## Teknologi
Next.js 16 (App Router, Server Components, Server Actions, `proxy.ts`) · React 19 · TypeScript (strict) · Zod 4 · Neon serverless · jose (JWT) · bcryptjs.

## Struktur
    app/(site)/[locale]/…   halaman publik (id/en): beranda, profil, informasi, layanan, publikasi
    app/(admin)/admin/      panel admin (login + dasbor)
    app/actions/            Server Actions: contact, auth, admin (CRUD)
    app/api/sampul/         gambar sampul (cache panjang)
    components/site|admin/  komponen UI (Sky 3D, Header, A11yPanel, EntityManager, …)
    lib/                    db, auth, queries, validators (zod), i18n (kamus ID/EN), fonts
    types/                  tipe data bersama
    proxy.ts                mengarahkan / → /id atau /en (cookie NEXT_LOCALE)
    schema.sql              seluruh skema + data awal

## Mulai
1. Buat proyek di https://neon.tech, jalankan isi `schema.sql` di SQL Editor (aman diulang).
2. `cp .env.example .env.local`, isi `DATABASE_URL` (Neon) dan `JWT_SECRET` (`openssl rand -hex 32`).
3. `npm install`
4. Buat admin: `npm run admin -- email@anda.com "kata-sandi-panjang"`
5. `npm run dev` lalu buka http://localhost:3000 (panel admin di `/admin`).

## Deploy ke Vercel
Unggah ke GitHub → impor di vercel.com/new (framework terdeteksi otomatis: Next.js) → isi `DATABASE_URL` dan `JWT_SECRET`
di Environment Variables (atau pasang integrasi Neon) → Deploy. Opsional: `NEXT_PUBLIC_SITE_URL=https://domain-anda` untuk sitemap/OG.

## Perubahan dari versi HTML + API sebelumnya
- Alamat kini berupa jalur asli, bukan hash: `/id/profil/visi`, `/en/layanan/3?tab=fitur`, `/id/publikasi/5`, `/id/publikasi?k=Berita&q=web&page=2`.
- Halaman dirender di server (SEO, judul/deskripsi per halaman, `sitemap.xml`, `robots.txt`). Pencarian, filter, dan pagination
  Publikasi berjalan di SQL (mencari di seluruh isi artikel, tanpa batas 100 data).
- Bahasa memakai kamus bertipe (`lib/i18n/dictionaries.ts`), bukan penerjemahan DOM. Isi database memakai kolom `*_en` bila ada.
- Semua perubahan admin memakai Server Actions + validasi Zod; sesi di cookie HttpOnly (8 jam), batas login 5×/15 menit, batas pesan kontak 5×/jam.
- Panel admin memakai satu komponen `EntityManager` untuk Publikasi, Informasi Publik, dan Layanan.

## Tema (putih) dan animasi
- Warna dominan putih (`--bg:#fff`), teks tinta `#10163a`, aksen bintang: Vega `#2f6fe0`, Deneb `#7a4ee0`, Altair `#ffb347`. Semua variabel ada di awal `app/globals.css`.
- Panel langit malam di hero memuat latar 3D (komponen `components/site/Sky.tsx`) dengan Segitiga Musim Panas yang mengikuti kursor; berhenti saat tidak terlihat.
- Animasi: orb pastel melayang (`.orbs`), elemen muncul bertahap (`.up`, nth-child), kartu terangkat, sampul berkilau, gradasi bergerak pada kata "Vega.".
  Semuanya mati bila pengunjung memilih "kurangi gerakan" atau menyalakan "Hentikan animasi" di panel aksesibilitas.
- Responsif: menu hamburger ≤ 860 px, hero dan kolom bertumpuk, tabel admin bisa digeser. Mode "Kontras tinggi" tetap hitam-putih penuh.

## Navbar responsif
Komponen `components/site/Header.tsx` (gaya di akhir `app/globals.css`):
- **Desktop (> 1000 px):** menu dengan panel besar (mega panel) penuh lebar yang terbuka saat disorot, difokus, atau diklik ▾. Isinya penjelasan singkat + kartu tautan. Header mengecil dan berbayang saat digulir.
- **Ikon cari:** membuka lapisan pencarian layar penuh. Formulir GET ke `/{bahasa}/publikasi?q=…` (berfungsi juga tanpa JavaScript).
- **Pemilih bahasa:** tombol ID/EN membuka daftar (Bahasa Indonesia, English); pilihan tersimpan di cookie.
- **Ponsel/tablet (≤ 1000 px):** hamburger membuka laci geser dari kanan dengan overlay, pencarian, menu akordeon (satu bagian terbuka), dan pilihan bahasa di bawah.
  Laci mengunci scroll halaman, menjebak fokus papan ketik, menutup dengan Esc/klik overlay/pindah halaman, lalu mengembalikan fokus ke tombol hamburger.

## Catatan
- Halaman yang membaca database dirender dinamis (`force-dynamic`), jadi `next build` tidak butuh koneksi database.
- Font Syne dan Figtree dimuat dengan `next/font/google` (diunduh saat build; butuh internet).
- Gambar sampul disimpan sebagai JPEG base64 di database (dikecilkan di browser). Untuk ratusan gambar, pindahkan ke Vercel Blob.
- Ganti teks placeholder `[Nama]` dan `[Isi dengan sejarah…]` di `lib/i18n/dictionaries.ts`.
