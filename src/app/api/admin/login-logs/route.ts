// =====================================================================
// API ADMIN: GET /api/admin/login-logs?limit=100&filter=all|success|failed
// Senarai rekod login terkini (siapa login, bila, dari peranti apa)
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { ok, serverError } from "@/lib/http";
// Import jenis data
import type { LoginLog } from "@/lib/types";

// Bentuk baris dari database
type LogRow = {
  id: string | number; // ID (BIGSERIAL datang sebagai teks)
  email: string; // Emel
  name: string | null; // Nama pengguna
  success: boolean; // Berjaya?
  reason: string | null; // Sebab gagal
  ip: string | null; // IP
  user_agent: string | null; // Peranti
  created_at: string | Date; // Masa
};

// Fungsi GET
export async function GET(request: Request) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Baca parameter URL
    const params = new URL(request.url).searchParams;
    // Bilangan rekod (maks 500)
    const limit = Math.min(500, Math.max(1, Number(params.get("limit")) || 100));
    // Penapis: all / success / failed
    const filter = params.get("filter") ?? "all";
    // Tukar penapis kepada nilai boolean (null = semua)
    const successFilter = filter === "success" ? true : filter === "failed" ? false : null;
    // Ambil log terkini bersama nama pengguna
    const rows = (await db()`
      SELECT l.id, l.email, u.name, l.success, l.reason, l.ip, l.user_agent, l.created_at
      FROM login_logs l
      LEFT JOIN users u ON u.id = l.user_id
      WHERE (${successFilter}::boolean IS NULL OR l.success = ${successFilter}::boolean)
      ORDER BY l.created_at DESC
      LIMIT ${limit}
    `) as LogRow[];
    // Tukar kepada format frontend
    const logs: LoginLog[] = rows.map((r) => ({
      id: Number(r.id), // ID
      email: r.email, // Emel
      name: r.name, // Nama
      success: r.success, // Berjaya?
      reason: r.reason, // Sebab
      ip: r.ip, // IP
      userAgent: r.user_agent, // Peranti
      createdAt: new Date(r.created_at).toISOString(), // Masa
    }));
    // Pulangkan data
    return ok({ logs });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
