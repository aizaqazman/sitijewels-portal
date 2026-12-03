// =====================================================================
// API ADMIN: GET /api/admin/users — senarai semua pengguna + status online
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login & penukar data
import { requireUser, toPublicUser, type UserRow } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import tempoh dianggap online
import { ONLINE_WINDOW_MINUTES } from "@/lib/constants";
// Import jenis data
import type { AdminUserRow } from "@/lib/types";

// Bentuk baris tambahan untuk admin
type AdminRow = UserRow & { last_login_at: string | Date | null; last_seen_at: string | Date | null; is_online: boolean };

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil semua pengguna; PENDING di atas, kemudian yang aktif terkini
    const rows = (await db()`
      SELECT id, name, email, phone, outlet, password_hash, role, status, created_at,
             last_login_at, last_seen_at,
             (last_seen_at IS NOT NULL AND last_seen_at > now() - make_interval(mins => ${ONLINE_WINDOW_MINUTES})) AS is_online
      FROM users
      ORDER BY (status = 'PENDING') DESC, last_seen_at DESC NULLS LAST, created_at DESC
    `) as AdminRow[];
    // Tukar setiap baris kepada format frontend
    const users: AdminUserRow[] = rows.map((row) => ({
      ...toPublicUser(row), // Medan asas (tanpa password)
      lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null, // Login terakhir
      lastSeenAt: row.last_seen_at ? new Date(row.last_seen_at).toISOString() : null, // Aktif terakhir
      isOnline: row.is_online, // Online sekarang?
    }));
    // Kira ringkasan untuk paparan atas
    const summary = {
      total: users.length, // Jumlah semua akaun
      pending: users.filter((u) => u.status === "PENDING").length, // Menunggu kelulusan
      approved: users.filter((u) => u.status === "APPROVED").length, // Aktif
      online: users.filter((u) => u.isOnline).length, // Sedang online
    };
    // Pulangkan data
    return ok({ users, summary });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
