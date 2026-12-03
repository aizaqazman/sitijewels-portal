// =====================================================================
// QUERY DATABASE YANG DIKONGSI (harga emas, promo, ansuran)
// =====================================================================

// Fail ini hanya untuk server
import "server-only";
// Import sambungan database
import { db } from "./db";
// Import tarikh hari ini (waktu Malaysia)
import { todayMY } from "./format";
// Import jenis data
import type { GoldPricePost, GoldPriceResponse, InstallmentProvider, Promo, PromoCategory, RateType, InstallmentType } from "./types";

// ------------------------------- HARGA EMAS -------------------------------

// Bentuk baris kemas kini (post) dari database
type GoldPostRow = { id: string; price_date: string; note: string | null; created_at: string | Date; created_by_name: string | null };
// Bentuk baris maklumat gambar (TANPA data fail supaya ringan)
type GoldImageRow = { id: string; post_id: string; width: number | null; height: number | null; size_bytes: number };

// Dapatkan senarai kemas kini harga emas beserta maklumat gambar
export async function getGoldPricePosts(options: { limit: number; includeFuture: boolean }): Promise<GoldPriceResponse> {
  // Tarikh hari ini (waktu Malaysia)
  const today = todayMY();
  // Ambil kemas kini terkini; staff tidak nampak tarikh masa depan
  const posts = (await db()`
    SELECT p.id, p.price_date::text AS price_date, p.note, p.created_at, u.name AS created_by_name
    FROM gold_price_posts p
    LEFT JOIN users u ON u.id = p.created_by
    WHERE (${options.includeFuture}::boolean OR p.price_date <= ${today}::date)
    ORDER BY p.price_date DESC, p.created_at DESC
    LIMIT ${options.limit}
  `) as GoldPostRow[];
  // Senarai ID post untuk ambil gambar sekali gus
  const ids = posts.map((p) => p.id);
  // Ambil maklumat gambar (tanpa kandungan fail) bagi semua post tersebut
  const images = ids.length
    ? ((await db()`
        SELECT id, post_id, width, height, size_bytes
        FROM gold_price_images
        WHERE post_id = ANY(${ids}::uuid[])
        ORDER BY sort_order ASC
      `) as GoldImageRow[])
    : [];
  // Gabungkan gambar ke dalam post masing-masing
  const mapped: GoldPricePost[] = posts.map((p) => ({
    id: p.id, // ID post
    priceDate: p.price_date, // Tarikh harga
    note: p.note, // Catatan
    createdAt: new Date(p.created_at).toISOString(), // Masa upload
    createdByName: p.created_by_name, // Nama admin
    images: images
      .filter((img) => img.post_id === p.id) // Gambar milik post ini sahaja
      .map((img) => ({ id: img.id, width: img.width, height: img.height, sizeBytes: Number(img.size_bytes) })), // Format frontend
  }));
  // Post pertama = terkini; selebihnya = sejarah
  return { today, latest: mapped[0] ?? null, history: mapped.slice(1) };
}

// --------------------------------- PROMO ---------------------------------

// Bentuk baris promo dari database
type PromoRow = {
  id: string; // ID
  title: string; // Tajuk
  content: string; // Isi
  image_url: string | null; // Gambar
  category: PromoCategory; // Kategori
  start_date: string | null; // Tarikh mula
  end_date: string | null; // Tarikh tamat
  is_pinned: boolean; // Dipin
  is_published: boolean; // Diterbitkan
  created_at: string | Date; // Masa cipta
};

// Tukar baris database kepada objek Promo
export function mapPromo(row: PromoRow): Promo {
  // Pulangkan objek camelCase
  return {
    id: row.id, // ID
    title: row.title, // Tajuk
    content: row.content, // Isi
    imageUrl: row.image_url, // Gambar
    category: row.category, // Kategori
    startDate: row.start_date, // Tarikh mula
    endDate: row.end_date, // Tarikh tamat
    isPinned: row.is_pinned, // Dipin
    isPublished: row.is_published, // Diterbitkan
    createdAt: new Date(row.created_at).toISOString(), // Masa cipta
  };
}

// Dapatkan senarai promo (admin nampak semua, staff nampak yang aktif sahaja)
export async function getPromos(options: { includeHidden: boolean }): Promise<Promo[]> {
  // Tarikh hari ini
  const today = todayMY();
  // Admin: nampak semua termasuk draf & tamat tempoh
  if (options.includeHidden) {
    // Ambil semua promo
    const rows = (await db()`
      SELECT id, title, content, image_url, category, start_date::text AS start_date, end_date::text AS end_date,
             is_pinned, is_published, created_at
      FROM promos
      ORDER BY is_pinned DESC, created_at DESC
    `) as PromoRow[];
    // Tukar & pulangkan
    return rows.map(mapPromo);
  }
  // Staff: hanya yang diterbitkan & dalam tempoh aktif
  const rows = (await db()`
    SELECT id, title, content, image_url, category, start_date::text AS start_date, end_date::text AS end_date,
           is_pinned, is_published, created_at
    FROM promos
    WHERE is_published = TRUE
      AND (start_date IS NULL OR start_date <= ${today}::date)
      AND (end_date IS NULL OR end_date >= ${today}::date)
    ORDER BY is_pinned DESC, created_at DESC
  `) as PromoRow[];
  // Tukar & pulangkan
  return rows.map(mapPromo);
}

// -------------------------------- ANSURAN --------------------------------

// Bentuk baris penyedia
type ProviderRow = { id: number; name: string; type: InstallmentType; is_active: boolean };
// Bentuk baris plan
type PlanRow = { id: number; provider_id: number; months: number; rate: number; rate_type: RateType; is_active: boolean };

// Dapatkan semua penyedia ansuran beserta tempoh
export async function getInstallmentProviders(options: { includeInactive: boolean }): Promise<InstallmentProvider[]> {
  // Ambil semua penyedia ikut susunan
  const providers = (await db()`
    SELECT id, name, type, is_active FROM installment_providers ORDER BY sort_order ASC, name ASC
  `) as ProviderRow[];
  // Ambil semua plan ikut bilangan bulan
  const plans = (await db()`
    SELECT id, provider_id, months, rate::float8 AS rate, rate_type, is_active
    FROM installment_plans ORDER BY months ASC
  `) as PlanRow[];
  // Gabungkan plan ke dalam penyedia masing-masing
  const result = providers.map((p) => ({
    id: p.id, // ID penyedia
    name: p.name, // Nama
    type: p.type, // EPP / BNPL
    isActive: p.is_active, // Aktif
    plans: plans
      .filter((plan) => plan.provider_id === p.id) // Plan milik penyedia ini sahaja
      .filter((plan) => options.includeInactive || plan.is_active) // Staff: hanya plan aktif
      .map((plan) => ({
        id: plan.id, // ID plan
        months: plan.months, // Bulan
        rate: Number(plan.rate), // Kadar
        rateType: plan.rate_type, // Jenis kadar
        isActive: plan.is_active, // Aktif
      })),
  }));
  // Admin nampak semua; staff hanya penyedia aktif yang ada sekurang-kurangnya 1 plan
  return options.includeInactive ? result : result.filter((p) => p.isActive && p.plans.length > 0);
}
