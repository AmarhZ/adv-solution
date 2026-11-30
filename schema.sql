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
