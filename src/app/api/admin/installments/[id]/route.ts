// =====================================================================
// API ADMIN: PATCH /api/admin/installments/[id] — kemas kini satu tempoh
// Body: { rate, rateType: "TOTAL"|"MONTHLY", isActive }
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan input
import { toPositiveNumber } from "@/lib/validate";

// Fungsi PATCH
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/installments/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID plan dari URL & tukar kepada nombor
    const id = Number((await ctx.params).id);
    // Semak ID sah
    if (!Number.isInteger(id)) return fail("ID tidak sah");
    // Baca data
    const body = await readJson(request);
    // Kadar baharu
    const rate = toPositiveNumber(body.rate);
    // Jenis kadar
    const rateType = body.rateType === "MONTHLY" ? "MONTHLY" : "TOTAL";
    // Aktif atau tidak
    const isActive = body.isActive !== false;
    // Semak kadar sah
    if (rate === null || rate > 100) return fail("Kadar mesti antara 0 hingga 100");
    // Simpan perubahan
    const rows = await db()`
      UPDATE installment_plans
      SET rate = ${rate}, rate_type = ${rateType}, is_active = ${isActive}, updated_at = now()
      WHERE id = ${id}
      RETURNING id
    `;
    // Jika plan tiada
    if (rows.length === 0) return fail("Plan tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Kadar dikemas kini" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
