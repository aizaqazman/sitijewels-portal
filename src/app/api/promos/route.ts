// =====================================================================
// API: GET /api/promos — senarai promo & berita aktif untuk staff
// =====================================================================

// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import query promo
import { getPromos } from "@/lib/queries";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Pulangkan promo aktif sahaja
    return ok({ promos: await getPromos({ includeHidden: false }) });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
