// Fail ini hanya boleh digunakan di server (elak kod database terbocor ke telefon pengguna)
import "server-only";
// Import fungsi "neon" untuk sambung ke database Neon (PostgreSQL) melalui HTTP
import { neon, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";

// PILIHAN (development tempatan sahaja): hantar query ke proxy HTTP Neon tempatan.
// Biarkan kosong di Vercel — driver akan guna endpoint Neon sebenar secara automatik.
if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT;

// Pembolehubah untuk simpan sambungan database supaya tidak dicipta berulang kali
let cachedSql: NeonQueryFunction<false, false> | null = null;

// Fungsi utama untuk dapatkan sambungan database
export function db(): NeonQueryFunction<false, false> {
  // Jika sambungan sudah wujud, terus guna semula
  if (cachedSql) return cachedSql;
  // Baca URL database dari fail .env (DATABASE_URL)
  const url = process.env.DATABASE_URL;
  // Jika URL tiada, hentikan dengan mesej yang jelas
  if (!url) throw new Error("DATABASE_URL belum diset dalam fail .env");
  // Cipta sambungan baharu ke Neon
  cachedSql = neon(url);
  // Pulangkan sambungan untuk digunakan
  return cachedSql;
}
