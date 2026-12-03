// =====================================================================
// API: GET /api/gold-prices?days=7 — harga emas terkini untuk staff
// =====================================================================

// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import query harga emas
import { getGoldPrices } from "@/lib/queries";

// Fungsi GET
export async function GET(request: Request) {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Baca parameter ?days= dari URL
    const daysParam = Number(new URL(request.url).searchParams.get("days") ?? 7);
    // Hadkan antara 1 hingga 60 hari
    const days = Number.isFinite(daysParam) ? Math.min(60, Math.max(1, Math.floor(daysParam))) : 7;
    // Dapatkan & pulangkan data
    return ok(await getGoldPrices(days));
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
