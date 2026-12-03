// =====================================================================
// API: POST /api/profile/password — staff tukar kata laluan sendiri
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import fungsi auth
import { hashPassword, requireUser, verifyPassword } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import semakan kekuatan kata laluan
import { passwordProblem } from "@/lib/validate";

// Fungsi POST
export async function POST(request: Request) {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { user, error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Baca data borang
    const body = await readJson(request);
    // Kata laluan semasa
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    // Kata laluan baharu
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    // Semak kekuatan kata laluan baharu
    const pwError = passwordProblem(newPassword);
    // Jika lemah, pulangkan mesej
    if (pwError) return fail(pwError);
    // Kata laluan baharu tidak boleh sama dengan lama
    if (currentPassword === newPassword) return fail("Kata laluan baharu mesti berbeza daripada yang lama");

    // Dapatkan hash kata laluan semasa dari database
    const rows = (await db()`SELECT password_hash FROM users WHERE id = ${user.id} LIMIT 1`) as { password_hash: string }[];
    // Sahkan kata laluan semasa betul
    if (!rows[0] || !(await verifyPassword(currentPassword, rows[0].password_hash))) {
      // Salah: pulangkan ralat
      return fail("Kata laluan semasa salah", 400);
    }

    // Hash kata laluan baharu
    const newHash = await hashPassword(newPassword);
    // Simpan kata laluan baharu
    await db()`UPDATE users SET password_hash = ${newHash}, updated_at = now() WHERE id = ${user.id}`;
    // Pulangkan mesej berjaya
    return ok({ message: "Kata laluan berjaya ditukar" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
