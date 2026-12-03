// =====================================================================
// API ADMIN: /api/admin/promos/[id]
//  - PATCH : kemas kini promo
//  - DELETE: padam promo
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan borang promo
import { parsePromo } from "../parse";

// Fungsi PATCH
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/promos/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID dari URL
    const { id } = await ctx.params;
    // Semak data borang
    const parsed = parsePromo(await readJson(request));
    // Jika ada ralat, pulangkan
    if (parsed.error !== null) return fail(parsed.error);
    // Ambil data bersih
    const p = parsed.data;
    // Kemas kini promo
    const rows = await db()`
      UPDATE promos
      SET title = ${p.title}, content = ${p.content}, image_url = ${p.imageUrl}, category = ${p.category},
          start_date = ${p.startDate}::date, end_date = ${p.endDate}::date,
          is_pinned = ${p.isPinned}, is_published = ${p.isPublished}, updated_at = now()
      WHERE id = ${id}
      RETURNING id
    `;
    // Jika promo tiada
    if (rows.length === 0) return fail("Promo tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Promo dikemas kini" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}

// Fungsi DELETE
export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/promos/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID dari URL
    const { id } = await ctx.params;
    // Padam promo
    const rows = await db()`DELETE FROM promos WHERE id = ${id} RETURNING id`;
    // Jika tiada
    if (rows.length === 0) return fail("Promo tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Promo dipadam" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
