# ADV Solution – Login admin, formulir kontak, Neon, Vercel

Struktur: `public/` (situs statis), `api/` (fungsi serverless Vercel), `lib/`, `schema.sql`, `scripts/`.

## 1. Neon (database)
1. Buat proyek di https://neon.tech, salin *connection string* (pooled) ke `.env.local` sebagai `DATABASE_URL`.
2. Buka **SQL Editor** di Neon, tempel isi `schema.sql`, lalu jalankan.
3. Isi `JWT_SECRET` di `.env.local` (`openssl rand -hex 32`).

## 2. Buat akun admin
    npm install
    npm run admin -- email@anda.com "kata-sandi-panjang-anda"

## 3. Coba lokal (opsional)
    npm i -g vercel && vercel dev

## 4. Deploy ke Vercel
1. Unggah folder ini ke repositori GitHub (`.env.local` tidak ikut karena ada di `.gitignore`).
2. Di https://vercel.com/new impor repositorinya. Framework: **Other** (biarkan bawaan).
3. Di **Settings > Environment Variables** isi `DATABASE_URL` dan `JWT_SECRET`
   (atau pasang integrasi Neon di Vercel Marketplace agar `DATABASE_URL` terisi otomatis).
4. Klik **Deploy**. Buka `https://domain-anda/#admin` untuk masuk.

## Keamanan yang sudah ada
Kata sandi di-hash bcrypt, sesi memakai cookie HttpOnly + Secure + SameSite=Strict (8 jam),
batas 5 kali gagal login per 15 menit per IP, batas 5 pesan kontak per jam per IP, kolom jebakan bot,
semua query berparameter, dan keluaran HTML di-escape.

## Ubah publikasi
Di admin > Publikasi, klik **Ubah** pada baris, edit judul/kategori di formulir, lalu **Simpan perubahan** (atau **Batal**).
Endpoint: `PUT /api/publikasi?id=ID` (khusus admin).

## Isi artikel dan halaman baca
Jalankan ulang `schema.sql` di Neon (aman, hanya menambah kolom `body`). Di admin > Publikasi isi kolom artikel
(paragraf dipisah baris kosong, `## ` untuk subjudul). Tiap publikasi punya alamat sendiri, misalnya `/#artikel-3`.
