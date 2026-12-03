-- =====================================================================
-- MIGRASI 01: Tukar harga emas daripada borang kepada UPLOAD GAMBAR
-- Jalankan SEKALI di Neon > SQL Editor (selamat dijalankan berulang kali).
-- =====================================================================

-- Jadual "kemas kini harga" — satu baris setiap kali admin upload
CREATE TABLE IF NOT EXISTS gold_price_posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- ID unik kemas kini
  price_date  DATE NOT NULL,                                             -- Tarikh harga ini berkuat kuasa
  note        TEXT,                                                      -- Catatan ringkas (pilihan)
  created_by  UUID REFERENCES users(id) ON DELETE SET NULL,              -- Admin yang upload
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Masa upload
);

-- Index kemas kini terkini
CREATE INDEX IF NOT EXISTS idx_gold_price_posts_created ON gold_price_posts (created_at DESC);

-- Jadual fail gambar
CREATE TABLE IF NOT EXISTS gold_price_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- ID unik gambar
  post_id     UUID NOT NULL REFERENCES gold_price_posts(id) ON DELETE CASCADE, -- Kemas kini pemilik
  sort_order  INT NOT NULL DEFAULT 0,                                    -- Susunan paparan
  mime_type   TEXT NOT NULL,                                             -- Jenis fail
  width       INT,                                                       -- Lebar (piksel)
  height      INT,                                                       -- Tinggi (piksel)
  size_bytes  INT NOT NULL,                                              -- Saiz fail (bait)
  data        BYTEA NOT NULL                                             -- Kandungan gambar
);

-- Index gambar ikut post
CREATE INDEX IF NOT EXISTS idx_gold_price_images_post ON gold_price_images (post_id, sort_order);

-- (PILIHAN) Jadual harga lama dalam bentuk borang tidak digunakan lagi.
-- Buang tanda "--" di baris bawah jika mahu padam jadual lama:
-- DROP TABLE IF EXISTS gold_prices;
