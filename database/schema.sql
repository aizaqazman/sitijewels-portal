-- =====================================================================
-- SITI JEWELS PORTAL — SKEMA DATABASE (PostgreSQL / Neon)
-- Cara guna: salin semua isi fail ini, buka Neon > SQL Editor, tampal & Run.
-- Fail ini selamat dijalankan berulang kali (guna IF NOT EXISTS / ON CONFLICT).
-- =====================================================================

-- Nota: gen_random_uuid() (jana UUID rawak) sudah terbina dalam PostgreSQL 13+ (Neon).

-- ---------------------------------------------------------------------
-- JADUAL 1: users — simpan semua akaun staff & admin
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- ID unik pengguna
  name           TEXT NOT NULL,                                          -- Nama penuh staff
  email          TEXT NOT NULL UNIQUE,                                   -- Emel (huruf kecil) untuk login, tidak boleh sama
  phone          TEXT,                                                   -- No. telefon (pilihan)
  outlet         TEXT,                                                   -- Cawangan / outlet staff bertugas
  password_hash  TEXT NOT NULL,                                          -- Kata laluan yang telah di-hash (bcrypt), BUKAN teks asal
  role           TEXT NOT NULL DEFAULT 'STAFF'                           -- Peranan: STAFF atau ADMIN
                 CHECK (role IN ('STAFF', 'ADMIN')),                     -- Hanya 2 nilai dibenarkan
  status         TEXT NOT NULL DEFAULT 'PENDING'                         -- Status akaun, mula-mula PENDING (tunggu admin)
                 CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')), -- Nilai status yang sah
  last_login_at  TIMESTAMPTZ,                                            -- Masa terakhir berjaya login
  last_seen_at   TIMESTAMPTZ,                                            -- Masa terakhir aktif dalam portal (untuk status "online")
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),                     -- Masa akaun didaftarkan
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()                      -- Masa akaun terakhir dikemas kini
);

-- Index supaya carian ikut status (contoh: senarai PENDING) lebih laju
CREATE INDEX IF NOT EXISTS idx_users_status ON users (status);

-- ---------------------------------------------------------------------
-- JADUAL 2: login_logs — rekod setiap cubaan login (berjaya & gagal)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS login_logs (
  id          BIGSERIAL PRIMARY KEY,                                     -- ID log (nombor bertambah)
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,              -- Pengguna berkaitan (kosong jika emel tak wujud)
  email       TEXT NOT NULL,                                             -- Emel yang dimasukkan semasa login
  success     BOOLEAN NOT NULL,                                          -- TRUE = berjaya, FALSE = gagal
  reason      TEXT,                                                      -- Sebab gagal (contoh: kata laluan salah)
  ip          TEXT,                                                      -- Alamat IP peranti
  user_agent  TEXT,                                                      -- Maklumat pelayar / telefon
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Masa cubaan login
);

-- Index untuk paparan log terkini & semakan cubaan gagal ikut emel
CREATE INDEX IF NOT EXISTS idx_login_logs_created ON login_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_email_created ON login_logs (email, created_at DESC);

-- ---------------------------------------------------------------------
-- JADUAL 3a: gold_price_posts — satu "kemas kini harga" oleh admin
-- (setiap kemas kini boleh ada beberapa gambar jadual harga)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gold_price_posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- ID unik kemas kini
  price_date  DATE NOT NULL,                                             -- Tarikh harga ini berkuat kuasa
  note        TEXT,                                                      -- Catatan ringkas (pilihan), cth "Harga naik RM3"
  created_by  UUID REFERENCES users(id) ON DELETE SET NULL,              -- Admin yang upload
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Masa upload
);

-- Index supaya carian kemas kini terkini lebih laju
CREATE INDEX IF NOT EXISTS idx_gold_price_posts_created ON gold_price_posts (created_at DESC);

-- ---------------------------------------------------------------------
-- JADUAL 3b: gold_price_images — fail gambar bagi setiap kemas kini
-- Gambar disimpan terus dalam database (tak perlu storan lain).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gold_price_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- ID unik gambar (digunakan dalam URL)
  post_id     UUID NOT NULL REFERENCES gold_price_posts(id) ON DELETE CASCADE, -- Kemas kini pemilik (padam post = padam gambar)
  sort_order  INT NOT NULL DEFAULT 0,                                    -- Susunan paparan
  mime_type   TEXT NOT NULL,                                             -- Jenis fail: image/jpeg, image/png, image/webp
  width       INT,                                                       -- Lebar gambar (piksel) untuk susun atur
  height      INT,                                                       -- Tinggi gambar (piksel) untuk susun atur
  size_bytes  INT NOT NULL,                                              -- Saiz fail (bait)
  data        BYTEA NOT NULL                                             -- Kandungan fail gambar
);

-- Index supaya gambar bagi satu post diambil dengan pantas
CREATE INDEX IF NOT EXISTS idx_gold_price_images_post ON gold_price_images (post_id, sort_order);

-- ---------------------------------------------------------------------
-- JADUAL 4: promos — berita & promosi marketing
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS promos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- ID unik promo
  title         TEXT NOT NULL,                                           -- Tajuk promo / berita
  content       TEXT NOT NULL,                                           -- Isi kandungan penuh
  image_url     TEXT,                                                    -- Pautan gambar (pilihan)
  category      TEXT NOT NULL DEFAULT 'PROMO'                            -- Kategori: PROMO atau NEWS
                CHECK (category IN ('PROMO', 'NEWS')),                   -- Hanya 2 kategori
  start_date    DATE,                                                    -- Tarikh mula promo (pilihan)
  end_date      DATE,                                                    -- Tarikh tamat promo (pilihan) — lepas tarikh ni tak dipapar
  is_pinned     BOOLEAN NOT NULL DEFAULT FALSE,                          -- Pin di atas sekali
  is_published  BOOLEAN NOT NULL DEFAULT TRUE,                           -- FALSE = draf, staff tak nampak
  created_by    UUID REFERENCES users(id) ON DELETE SET NULL,            -- Admin yang cipta
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),                      -- Masa dicipta
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()                       -- Masa dikemas kini
);

-- ---------------------------------------------------------------------
-- JADUAL 5: installment_providers — senarai bank (EPP) & BNPL
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS installment_providers (
  id          SERIAL PRIMARY KEY,                                        -- ID penyedia
  name        TEXT NOT NULL UNIQUE,                                      -- Nama bank / BNPL (unik)
  type        TEXT NOT NULL CHECK (type IN ('EPP', 'BNPL')),             -- Jenis plan
  sort_order  INT NOT NULL DEFAULT 0,                                    -- Susunan paparan
  is_active   BOOLEAN NOT NULL DEFAULT TRUE                              -- FALSE = sorok dari staff
);

-- ---------------------------------------------------------------------
-- JADUAL 6: installment_plans — tempoh & kadar setiap penyedia
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS installment_plans (
  id           SERIAL PRIMARY KEY,                                       -- ID plan
  provider_id  INT NOT NULL REFERENCES installment_providers(id) ON DELETE CASCADE, -- Bank / BNPL pemilik plan
  months       INT NOT NULL CHECK (months > 0),                          -- Tempoh ansuran (bulan)
  rate         NUMERIC(6, 3) NOT NULL DEFAULT 0 CHECK (rate >= 0),       -- Kadar caj (%) — default 0%
  rate_type    TEXT NOT NULL DEFAULT 'TOTAL'                             -- Cara kira kadar
               CHECK (rate_type IN ('TOTAL', 'MONTHLY')),                -- TOTAL = % sekali, MONTHLY = % x bilangan bulan
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,                            -- FALSE = sorok tempoh ini
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),                       -- Masa dikemas kini
  UNIQUE (provider_id, months)                                           -- Satu tempoh sekali sahaja bagi setiap penyedia
);

-- =====================================================================
-- DATA AWAL (SEED): senarai bank & BNPL mengikut senarai syarikat
-- =====================================================================

-- Masukkan semua penyedia (abaikan jika nama sudah wujud)
INSERT INTO installment_providers (name, type, sort_order) VALUES
  ('Affin Bank',         'EPP',  1),   -- EPP kad kredit Affin
  ('Alliance Bank',      'EPP',  2),   -- EPP kad kredit Alliance
  ('Standard Chartered', 'EPP',  3),   -- EPP kad kredit Standard Chartered
  ('Ambank Group',       'EPP',  4),   -- EPP kad kredit AmBank
  ('Citibank',           'EPP',  5),   -- EPP kad kredit Citibank
  ('Public Bank',        'EPP',  6),   -- EPP kad kredit Public Bank
  ('HSBC',               'EPP',  7),   -- EPP kad kredit HSBC
  ('UOB',                'EPP',  8),   -- EPP kad kredit UOB
  ('OCBC',               'EPP',  9),   -- EPP kad kredit OCBC
  ('RHB',                'EPP', 10),   -- EPP kad kredit RHB
  ('Aeon Credit',        'EPP', 11),   -- EPP Aeon Credit
  ('Maybank',            'EPP', 12),   -- EPP kad kredit Maybank
  ('BSN',                'EPP', 13),   -- EPP kad kredit BSN
  ('Grab PayLater',      'BNPL', 20),  -- BNPL Grab
  ('SPayLater',          'BNPL', 21)   -- BNPL Shopee
ON CONFLICT (name) DO NOTHING;        -- Jangan duplicate bila fail dijalankan semula

-- Masukkan tempoh (bulan) bagi setiap penyedia, kadar default 0%
INSERT INTO installment_plans (provider_id, months)              -- Hanya isi penyedia & bulan; kadar guna default
SELECT p.id, m.months                                            -- Ambil ID penyedia + bulan
FROM installment_providers p                                     -- Daripada jadual penyedia
CROSS JOIN LATERAL unnest(                                       -- Pecahkan array bulan kepada baris
  CASE p.name                                                    -- Pilih array bulan ikut nama penyedia
    WHEN 'Affin Bank'         THEN ARRAY[6, 12, 24]              -- Affin: 6/12/24
    WHEN 'Alliance Bank'      THEN ARRAY[6, 12, 24, 36]          -- Alliance: 6/12/24/36
    WHEN 'Standard Chartered' THEN ARRAY[3, 6, 12, 24, 36]       -- Standard Chartered: 3/6/12/24/36
    WHEN 'Ambank Group'       THEN ARRAY[6, 12, 24]              -- AmBank: 6/12/24
    WHEN 'Citibank'           THEN ARRAY[6, 12, 24]              -- Citibank: 6/12/24
    WHEN 'Public Bank'        THEN ARRAY[6, 12]                  -- Public Bank: 6/12
    WHEN 'HSBC'               THEN ARRAY[3, 6, 12, 24, 36]       -- HSBC: 3/6/12/24/36
    WHEN 'UOB'                THEN ARRAY[6, 12, 24, 36]          -- UOB: 6/12/24/36
    WHEN 'OCBC'               THEN ARRAY[6, 12, 24, 36]          -- OCBC: 6/12/24/36
    WHEN 'RHB'                THEN ARRAY[3, 6, 12, 24]           -- RHB: 3/6/12/24
    WHEN 'Aeon Credit'        THEN ARRAY[6, 12, 18]              -- Aeon Credit: 6/12/18
    WHEN 'Maybank'            THEN ARRAY[6, 12, 18, 24]          -- Maybank: 6/12/18/24
    WHEN 'BSN'                THEN ARRAY[6, 12, 18, 24, 36]      -- BSN: 6/12/18/24/36
    WHEN 'Grab PayLater'      THEN ARRAY[4]                      -- Grab PayLater: 4 bulan
    WHEN 'SPayLater'          THEN ARRAY[1, 2, 3, 6]             -- SPayLater: 1/2/3/6
    ELSE ARRAY[]::INT[]                                          -- Penyedia lain: tiada tempoh default
  END
) AS m(months)                                                   -- Namakan lajur hasil unnest sebagai "months"
ON CONFLICT (provider_id, months) DO NOTHING;                    -- Jangan tindih kadar yang admin sudah ubah
