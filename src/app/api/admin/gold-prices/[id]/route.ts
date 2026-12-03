// =====================================================================
// API ADMIN: DELETE /api/admin/gold-prices/[id] — padam satu kemas kini
// (semua gambar dalam kemas kini itu turut dipadam)
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, serverError } from "@/lib/http";

// Fungsi DELETE
export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/gold-prices/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID dari URL
    const { id } = await ctx.params;
    // Semak format UUID
    if (!/^[0-9a-f-]{36}$/i.test(id)) return fail("Kemas kini tidak dijumpai", 404);
    // Padam post (gambar dipadam automatik melalui ON DELETE CASCADE)
    const rows = await db()`DELETE FROM gold_price_posts WHERE id = ${id}::uuid RETURNING id`;
    // Jika tiada
    if (rows.length === 0) return fail("Kemas kini tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Kemas kini harga dipadam" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
