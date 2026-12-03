// =====================================================================
// API: GET /api/installments — senarai bank/BNPL & tempoh untuk kalkulator
// =====================================================================

// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import query ansuran
import { getInstallmentProviders } from "@/lib/queries";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Pulangkan penyedia aktif sahaja
    return ok({ providers: await getInstallmentProviders({ includeInactive: false }) });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
