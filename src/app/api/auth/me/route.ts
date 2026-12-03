// =====================================================================
// API: GET /api/auth/me — dapatkan pengguna semasa
// Juga bertindak sebagai "heartbeat": kemas kini last_seen_at supaya
// admin boleh nampak siapa yang sedang online.
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { user, error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Kemas kini masa aktif terakhir
    await db()`UPDATE users SET last_seen_at = now() WHERE id = ${user.id}`;
    // Pulangkan maklumat pengguna
    return ok({ user });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
