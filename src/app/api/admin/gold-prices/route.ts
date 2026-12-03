// =====================================================================
// API ADMIN: POST /api/admin/gold-prices — simpan harga emas bagi satu tarikh
// Body: { date: "2026-12-01", items: [{ purity, sellPrice, buyPrice }] }
// Harga lama bagi tarikh yang sama akan diganti sepenuhnya.
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan input
import { cleanText, isValidDate, toPositiveNumber } from "@/lib/validate";

// Fungsi POST
export async function POST(request: Request) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { user, error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Baca data
    const body = await readJson(request);
    // Ambil tarikh
    const date = cleanText(body.date, 10);
    // Semak format tarikh
    if (!isValidDate(date)) return fail("Tarikh tidak sah");
    // Pastikan items ialah senarai
    const rawItems = Array.isArray(body.items) ? body.items : [];
    // Semak & bersihkan setiap baris harga
    const items: { purity: string; sell: number; buy: number | null }[] = [];
    // Ulang setiap baris yang dihantar
    for (const raw of rawItems) {
      // Pastikan baris ialah objek
      const item = (raw ?? {}) as Record<string, unknown>;
      // Ketulenan (contoh 916)
      const purity = cleanText(item.purity, 20);
      // Harga jual
      const sell = toPositiveNumber(item.sellPrice);
      // Harga beli (pilihan — kosong dibenarkan)
      const buy = item.buyPrice === "" || item.buyPrice === null || item.buyPrice === undefined ? null : toPositiveNumber(item.buyPrice);
      // Langkau baris yang kosong sepenuhnya
      if (!purity && sell === null) continue;
      // Ketulenan wajib
      if (!purity) return fail("Sila isi ketulenan emas bagi setiap baris");
      // Harga jual wajib & mesti lebih 0
      if (sell === null || sell <= 0) return fail(`Harga jual bagi ${purity} tidak sah`);
      // Jika harga beli diisi tetapi tidak sah
      if (buy === null && item.buyPrice !== "" && item.buyPrice !== null && item.buyPrice !== undefined) return fail(`Harga beli bagi ${purity} tidak sah`);
      // Elak ketulenan berulang
      if (items.some((i) => i.purity === purity)) return fail(`Ketulenan ${purity} berulang`);
      // Tambah ke senarai
      items.push({ purity, sell, buy });
    }
    // Mesti ada sekurang-kurangnya satu harga
    if (items.length === 0) return fail("Sila masukkan sekurang-kurangnya satu harga");

    // Sediakan sambungan database
    const sql = db();
    // Jalankan dalam satu transaksi: padam harga lama tarikh ini, kemudian masukkan yang baharu
    await sql.transaction([
      // Padam harga lama bagi tarikh ini
      sql`DELETE FROM gold_prices WHERE price_date = ${date}::date`,
      // Masukkan setiap harga baharu (ikut susunan borang)
      ...items.map(
        (item, index) => sql`
          INSERT INTO gold_prices (price_date, purity, sell_price, buy_price, sort_order, updated_by)
          VALUES (${date}::date, ${item.purity}, ${item.sell}, ${item.buy}, ${index}, ${user.id})
        `,
      ),
    ]);
    // Berjaya
    return ok({ message: `Harga emas ${date} disimpan` });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
