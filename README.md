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

## Gambar sampul
Jalankan ulang `schema.sql` di Neon (menambah kolom `cover` dan `updated_at`). Di admin > Publikasi pilih gambar:
browser mengecilkannya (maks. 1280 px, JPEG) lalu disimpan di database dan disajikan lewat `/api/sampul?id=ID`
dengan cache panjang. Untuk ratusan artikel bergambar, pindahkan ke Vercel Blob.

## Pencarian dan filter kategori
Di halaman Publikasi ada kolom cari (judul + ringkasan, beberapa kata berarti semuanya harus cocok, kata yang cocok disorot)
dan tombol kategori dengan jumlahnya. Penyaringan dilakukan di browser atas 100 publikasi terbaru, jadi tidak ada perubahan database.

## Pagination
Halaman Publikasi menampilkan 6 kartu per halaman (ubah konstanta `PS` di `public/index.html`), dengan tombol
sebelumnya/berikutnya dan nomor halaman. Pencarian dan filter kategori selalu kembali ke halaman 1.

## Informasi Publik dari admin
Jalankan ulang `schema.sql` di Neon (membuat tabel `public_info` + 4 contoh). Di admin > Informasi Publik Anda bisa
tambah/ubah/hapus entri, mengatur kategori, urutan (angka kecil tampil dulu), tautan dokumen (hanya http/https), dan saklar
tampil/sembunyi. Halaman publik mengelompokkan entri per kategori. Endpoint: `/api/informasi`.

## Layanan dari admin
Jalankan ulang `schema.sql` di Neon (tabel `services` + 4 layanan awal). Di admin > Layanan: tambah/ubah/hapus layanan,
pilih warna bintang, urutan, harga/catatan opsional, dan saklar tampil. Kartu di halaman Layanan punya tautan "Konsultasi"
yang menuju formulir kontak. Endpoint: `/api/layanan`.
