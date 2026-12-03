// =====================================================================
// API: PATCH /api/profile — staff kemas kini profil sendiri
// (nama, telefon, outlet). Emel & peranan tidak boleh diubah di sini.
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login & penukar data pengguna
import { requireUser, toPublicUser, type UserRow } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan input
import { cleanText, isValidOutlet, isValidPhone } from "@/lib/validate";

// Fungsi PATCH
export async function PATCH(request: Request) {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { user, error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Baca data borang
    const body = await readJson(request);
    // Ambil nama baharu
    const name = cleanText(body.name, 100);
    // Ambil telefon baharu
    const phone = cleanText(body.phone, 20);
    // Ambil outlet baharu
    const outlet = cleanText(body.outlet, 50);

    // Semak nama
    if (name.length < 2) return fail("Sila masukkan nama penuh");
    // Semak telefon
    if (!isValidPhone(phone)) return fail("Format no. telefon tidak sah");
    // Semak outlet
    if (!isValidOutlet(outlet)) return fail("Sila pilih outlet");

    // Simpan perubahan & pulangkan data terkini
    const rows = (await db()`
      UPDATE users
      SET name = ${name}, phone = ${phone || null}, outlet = ${outlet}, updated_at = now()
      WHERE id = ${user.id}
      RETURNING id, name, email, phone, outlet, password_hash, role, status, created_at
    `) as UserRow[];
    // Pulangkan profil terkini
    return ok({ user: toPublicUser(rows[0]) });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
