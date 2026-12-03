// =====================================================================
// API ADMIN: /api/admin/users/[id]
//  - PATCH : tukar status (lulus/tolak/gantung) atau peranan (STAFF/ADMIN)
//  - DELETE: padam akaun
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import jenis data
import type { Role, UserStatus } from "@/lib/types";

// Senarai status yang dibenarkan
const STATUSES: UserStatus[] = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];
// Senarai peranan yang dibenarkan
const ROLES: Role[] = ["STAFF", "ADMIN"];

// Fungsi PATCH: kemas kini status / peranan
export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { user: admin, error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID pengguna dari URL
    const { id } = await ctx.params;
    // Admin tidak boleh ubah akaun sendiri (elak terkunci keluar)
    if (id === admin.id) return fail("Anda tidak boleh ubah status / peranan akaun sendiri");
    // Baca data
    const body = await readJson(request);
    // Status baharu (jika dihantar)
    const status = typeof body.status === "string" ? (body.status as UserStatus) : null;
    // Peranan baharu (jika dihantar)
    const role = typeof body.role === "string" ? (body.role as Role) : null;
    // Semak status sah
    if (status && !STATUSES.includes(status)) return fail("Status tidak sah");
    // Semak peranan sah
    if (role && !ROLES.includes(role)) return fail("Peranan tidak sah");
    // Mesti ada sekurang-kurangnya satu perubahan
    if (!status && !role) return fail("Tiada perubahan dihantar");

    // Kemas kini (COALESCE = kekalkan nilai lama jika null)
    const rows = await db()`
      UPDATE users
      SET status = COALESCE(${status}, status),
          role = COALESCE(${role}, role),
          updated_at = now()
      WHERE id = ${id}
      RETURNING id
    `;
    // Jika tiada baris dikemas kini, pengguna tak wujud
    if (rows.length === 0) return fail("Pengguna tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Akaun dikemas kini" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}

// Fungsi DELETE: padam akaun pengguna
export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { user: admin, error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Ambil ID dari URL
    const { id } = await ctx.params;
    // Tidak boleh padam akaun sendiri
    if (id === admin.id) return fail("Anda tidak boleh padam akaun sendiri");
    // Padam pengguna
    const rows = await db()`DELETE FROM users WHERE id = ${id} RETURNING id`;
    // Jika tiada, pengguna tak wujud
    if (rows.length === 0) return fail("Pengguna tidak dijumpai", 404);
    // Berjaya
    return ok({ message: "Akaun dipadam" });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
