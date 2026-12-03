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
import type { GoldPrice, GoldPriceResponse, InstallmentProvider, Promo, PromoCategory, RateType, InstallmentType } from "./types";

// ------------------------------- HARGA EMAS -------------------------------

// Bentuk baris harga emas dari database
type GoldRow = { price_date: string; purity: string; sell_price: number; buy_price: number | null; updated_at: string | Date };

// Tukar baris database kepada objek GoldPrice
function mapGold(row: GoldRow): GoldPrice {
  // Pulangkan objek dengan nama medan camelCase
  return {
    priceDate: row.price_date, // Tarikh
    purity: row.purity, // Ketulenan
    sellPrice: Number(row.sell_price), // Harga jual
    buyPrice: row.buy_price === null ? null : Number(row.buy_price), // Harga beli
    updatedAt: new Date(row.updated_at).toISOString(), // Masa kemas kini
  };
}

// Dapatkan harga emas terkini + sejarah beberapa hari
export async function getGoldPrices(days = 7): Promise<GoldPriceResponse> {
  // Tarikh hari ini
  const today = todayMY();
  // Ambil semua harga bagi N tarikh terkini (tidak termasuk tarikh masa depan)
  const rows = (await db()`
    SELECT price_date::text AS price_date, purity, sell_price::float8 AS sell_price,
           buy_price::float8 AS buy_price, updated_at
    FROM gold_prices
    WHERE price_date IN (
      SELECT DISTINCT price_date FROM gold_prices
      WHERE price_date <= ${today}::date
      ORDER BY price_date DESC
      LIMIT ${days}
    )
    ORDER BY price_date DESC, sort_order ASC, purity DESC
  `) as GoldRow[];
  // Tukar semua baris
  const history = rows.map(mapGold);
  // Tarikh paling baru (baris pertama kerana disusun menurun)
  const latestDate = history[0]?.priceDate ?? null;
  // Tapis harga bagi tarikh terkini sahaja
  const latest = history.filter((item) => item.priceDate === latestDate);
  // Pulangkan semua
  return { latestDate, today, latest, history };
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
