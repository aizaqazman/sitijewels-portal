// =====================================================================
// API: GET /api/gold-prices?limit=10 — gambar harga emas terkini untuk staff
// Pulangkan maklumat gambar sahaja; fail gambar diambil melalui
// /api/gold-prices/images/[id]
// =====================================================================

// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import query harga emas
import { getGoldPricePosts } from "@/lib/queries";

// Fungsi GET
export async function GET(request: Request) {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Baca parameter ?limit= dari URL (bilangan kemas kini termasuk yang terkini)
    const limitParam = Number(new URL(request.url).searchParams.get("limit") ?? 10);
    // Hadkan antara 1 hingga 30
    const limit = Number.isFinite(limitParam) ? Math.min(30, Math.max(1, Math.floor(limitParam))) : 10;
    // Staff tidak nampak kemas kini bertarikh masa depan
    return ok(await getGoldPricePosts({ limit, includeFuture: false }));
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
