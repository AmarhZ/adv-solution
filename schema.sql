CREATE TABLE IF NOT EXISTS admins (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS login_attempts (
  ip text NOT NULL,
  at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_at ON login_attempts (ip, at);
CREATE TABLE IF NOT EXISTS messages (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  body text NOT NULL,
  ip text,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS publications (
  id serial PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Berita',
  created_at timestamptz DEFAULT now()
);
INSERT INTO publications (title, category)
SELECT * FROM (VALUES
 ('ADV Solution resmi meluncurkan layanan website','Berita'),
 ('Lima alasan bisnis Anda butuh website','Artikel'),
 ('Jadwal layanan akhir tahun','Pengumuman')) v
WHERE NOT EXISTS (SELECT 1 FROM publications);

-- Kolom isi artikel (aman dijalankan ulang)
ALTER TABLE publications ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '';
UPDATE publications SET body = E'ADV Solution dengan bangga memperkenalkan layanan pembuatan website untuk individu dan perusahaan.\n\n## Apa yang kami tawarkan\nWebsite portofolio, profil perusahaan, sistem fungsional, dan e-commerce.' WHERE body = '' AND title LIKE 'ADV Solution resmi%';

-- Gambar sampul (JPEG base64, sudah dikompres di browser) dan waktu ubah
ALTER TABLE publications ADD COLUMN IF NOT EXISTS cover text NOT NULL DEFAULT '';
ALTER TABLE publications ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Informasi Publik yang dikelola dari admin
CREATE TABLE IF NOT EXISTS public_info (
  id serial PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Informasi Berkala',
  url text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  updated_at timestamptz DEFAULT now()
);
INSERT INTO public_info (title, description, category, sort_order)
SELECT * FROM (VALUES
 ('Laporan kegiatan perusahaan','Ringkasan kegiatan dan capaian layanan ADV Solution.','Informasi Berkala',1),
 ('Pemberitahuan gangguan layanan','Informasi mendesak bila terjadi gangguan atau pemeliharaan sistem.','Informasi Serta Merta',2),
 ('Profil dan legalitas perusahaan','Dokumen identitas, legalitas, dan struktur perusahaan.','Informasi Setiap Saat',3),
 ('Kebijakan privasi','Cara kami mengumpulkan, menyimpan, dan melindungi data Anda.','Kebijakan',4)) v
WHERE NOT EXISTS (SELECT 1 FROM public_info);

-- Layanan yang dikelola dari admin
CREATE TABLE IF NOT EXISTS services (
  id serial PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'biru',
  price_note text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  updated_at timestamptz DEFAULT now()
);
INSERT INTO services (title, description, color, sort_order)
SELECT * FROM (VALUES
 ('Website portofolio','Tampilkan karya dan keahlian Anda dengan halaman yang memikat.','biru',1),
 ('Website profil perusahaan','Wajah resmi perusahaan Anda: profil, layanan, dan kontak.','ungu',2),
 ('Website fungsional perusahaan','Sistem internal seperti absensi, inventaris, dan pelaporan.','emas',3),
 ('E-commerce','Toko online lengkap dengan katalog, keranjang, dan pembayaran.','hijau',4)) v
WHERE NOT EXISTS (SELECT 1 FROM services);

-- Pengaturan situs (kontak, media sosial, peta) untuk footer
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT ''
);

-- Detail layanan: deskripsi lengkap, fitur, alur kerja, estimasi, gambar sampul
ALTER TABLE services ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS features text NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS steps text NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS duration text NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS cover text NOT NULL DEFAULT '';
UPDATE services SET duration='1–2 minggu', body=E'Halaman pribadi yang menampilkan karya, pengalaman, dan keahlian Anda secara rapi.\n\n## Cocok untuk\nFreelancer, kreator, fotografer, desainer, dan profesional yang ingin tampil meyakinkan.', features=E'Galeri karya yang responsif\nHalaman tentang dan kontak\nTampilan nyaman di ponsel\nOptimasi dasar mesin pencari', steps=E'Konsultasi dan pengumpulan materi\nDesain tampilan\nPengembangan dan uji coba\nTayang dan serah terima' WHERE title='Website portofolio' AND features='';
UPDATE services SET duration='2–4 minggu', body=E'Wajah resmi perusahaan Anda di internet: profil, layanan, tim, berita, dan kontak.\n\n## Cocok untuk\nUsaha kecil hingga perusahaan yang ingin tampil profesional dan dipercaya.', features=E'Halaman profil, layanan, dan tim\nPengelolaan berita dari admin\nFormulir kontak\nPeta lokasi dan media sosial', steps=E'Konsultasi kebutuhan\nPerancangan struktur dan desain\nPengembangan dan pengisian konten\nUji coba, tayang, dan pelatihan admin' WHERE title='Website profil perusahaan' AND features='';
UPDATE services SET duration='4–8 minggu', body=E'Sistem berbasis web untuk mengurus pekerjaan internal perusahaan agar lebih rapi dan terukur.\n\n## Contoh\nAbsensi, inventaris, pengajuan cuti, dan pelaporan.', features=E'Login dan hak akses per peran\nDasbor dan laporan\nUnggah dan ekspor data\nRiwayat aktivitas pengguna', steps=E'Analisis alur kerja\nPerancangan sistem dan basis data\nPengembangan bertahap\nUji coba pengguna dan peluncuran' WHERE title='Website fungsional perusahaan' AND features='';
UPDATE services SET duration='4–8 minggu', body=E'Toko online lengkap untuk menjual produk Anda kapan saja.\n\n## Cocok untuk\nUMKM dan merek yang ingin menjual langsung kepada pelanggan.', features=E'Katalog produk dan kategori\nKeranjang dan checkout\nIntegrasi pembayaran dan ongkos kirim\nPengelolaan pesanan dari admin', steps=E'Konsultasi produk dan alur penjualan\nDesain toko\nPengembangan dan integrasi pembayaran\nUji transaksi dan peluncuran' WHERE title='E-commerce' AND features='';
