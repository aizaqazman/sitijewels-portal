// =====================================================================
// API ADMIN: POST /api/admin/users/[id]/reset-password
// Jana kata laluan sementara untuk staff yang terlupa kata laluan.
// Admin beritahu staff kata laluan ini, kemudian staff tukar di Profil.
// =====================================================================

// Import fungsi nombor rawak yang selamat
import { randomInt } from "node:crypto";
// Import sambungan database
import { db } from "@/lib/db";
// Import fungsi auth
import { hashPassword, requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, serverError } from "@/lib/http";

// Jana kata laluan sementara, contoh: SJ-k7m2p9q4
function generateTempPassword(): string {
  // Huruf & nombor yang mudah dibaca (tiada 0/o/1/l untuk elak keliru)
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  // Mula dengan awalan "SJ-"
  let result = "SJ-";
  // Tambah 8 aksara rawak
  for (let i = 0; i < 8; i++) result += chars[randomInt(chars.length)];
  // Pastikan ada sekurang-kurangnya satu nombor (syarat kata laluan)
  return /[0-9]/.test(result) ? result : `${result}${randomInt(10)}`;
}

// Fungsi POST
export async function POST(_request: Request, ctx: RouteContext<"/api/admin/users/[id]/reset-password">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID dari URL
    const { id } = await ctx.params;
    // Jana kata laluan sementara
    const tempPassword = generateTempPassword();
    // Hash kata laluan
    const hash = await hashPassword(tempPassword);
    // Simpan ke database
    const rows = await db()`UPDATE users SET password_hash = ${hash}, updated_at = now() WHERE id = ${id} RETURNING id`;
    // Jika pengguna tiada
    if (rows.length === 0) return fail("Pengguna tidak dijumpai", 404);
    // Pulangkan kata laluan sementara (dipaparkan sekali sahaja kepada admin)
    return ok({ tempPassword });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
