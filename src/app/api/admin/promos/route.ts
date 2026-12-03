// =====================================================================
// API ADMIN: /api/admin/promos
//  - GET : semua promo (termasuk draf & tamat tempoh)
//  - POST: cipta promo / berita baharu
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import query promo
import { getPromos } from "@/lib/queries";
// Import fungsi semakan borang promo
import { parsePromo } from "./parse";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Pulangkan semua promo
    return ok({ promos: await getPromos({ includeHidden: true }) });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}

// Fungsi POST
export async function POST(request: Request) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { user, error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Semak data borang
    const parsed = parsePromo(await readJson(request));
    // Jika ada ralat, pulangkan
    if (parsed.error !== null) return fail(parsed.error);
    // Ambil data bersih
    const p = parsed.data;
    // Simpan promo baharu
    await db()`
      INSERT INTO promos (title, content, image_url, category, start_date, end_date, is_pinned, is_published, created_by)
      VALUES (${p.title}, ${p.content}, ${p.imageUrl}, ${p.category}, ${p.startDate}::date, ${p.endDate}::date,
              ${p.isPinned}, ${p.isPublished}, ${user.id})
    `;
    // Berjaya (201 = dicipta)
    return ok({ message: "Promo disimpan" }, 201);
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
