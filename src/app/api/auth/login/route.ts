// =====================================================================
// API: POST /api/auth/login — log masuk staff / admin
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import fungsi auth (semak password, cookie, tukar data pengguna)
import { sessionCookieOptions, toPublicUser, verifyPassword, type UserRow } from "@/lib/auth";
// Import fungsi cipta token sesi
import { createSessionToken } from "@/lib/session";
// Import fungsi respons API
import { fail, getClientIp, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan input
import { cleanText } from "@/lib/validate";
// Import tetapan had cubaan login
import { LOGIN_LOCK_MINUTES, MAX_FAILED_LOGINS, SESSION_COOKIE } from "@/lib/constants";

// Fungsi bantu: simpan rekod cubaan login ke jadual login_logs
async function logAttempt(params: {
  userId: string | null; // ID pengguna (jika wujud)
  email: string; // Emel dimasukkan
  success: boolean; // Berjaya atau tidak
  reason: string | null; // Sebab gagal
  ip: string | null; // Alamat IP
  userAgent: string | null; // Maklumat peranti
}) {
  // Masukkan satu baris log
  await db()`
    INSERT INTO login_logs (user_id, email, success, reason, ip, user_agent)
    VALUES (${params.userId}, ${params.email}, ${params.success}, ${params.reason}, ${params.ip}, ${params.userAgent})
  `;
}

// Fungsi yang dijalankan bila frontend hantar POST ke laluan ini
export async function POST(request: Request) {
  // Tangkap sebarang ralat tidak dijangka
  try {
    // Baca data borang
    const body = await readJson(request);
    // Ambil emel dalam huruf kecil
    const email = cleanText(body.email, 150).toLowerCase();
    // Ambil kata laluan
    const password = typeof body.password === "string" ? body.password : "";
    // Ambil IP pengguna
    const ip = getClientIp(request);
    // Ambil maklumat peranti (dipotong supaya tak terlalu panjang)
    const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? null;

    // Pastikan kedua-dua medan diisi
    if (!email || !password) return fail("Sila masukkan emel dan kata laluan");

    // Kira cubaan gagal bagi emel ini dalam tempoh sekatan
    const failed = (await db()`
      SELECT COUNT(*)::int AS count
      FROM login_logs
      WHERE email = ${email}
        AND success = FALSE
        AND created_at > now() - make_interval(mins => ${LOGIN_LOCK_MINUTES})
    `) as { count: number }[];
    // Jika melebihi had, sekat sementara
    if ((failed[0]?.count ?? 0) >= MAX_FAILED_LOGINS) {
      // Pulangkan ralat 429 (terlalu banyak cubaan)
      return fail(`Terlalu banyak cubaan gagal. Cuba lagi selepas ${LOGIN_LOCK_MINUTES} minit.`, 429);
    }

    // Cari pengguna ikut emel
    const rows = (await db()`
      SELECT id, name, email, phone, outlet, password_hash, role, status, created_at
      FROM users WHERE email = ${email} LIMIT 1
    `) as UserRow[];
    // Ambil baris pertama
    const user = rows[0];

    // Jika emel tak wujud ATAU kata laluan salah (mesej sama supaya lebih selamat)
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      // Rekod cubaan gagal
      await logAttempt({ userId: user?.id ?? null, email, success: false, reason: "Emel / kata laluan salah", ip, userAgent });
      // Pulangkan ralat 401
      return fail("Emel atau kata laluan salah", 401);
    }

    // Akaun masih menunggu kelulusan admin
    if (user.status === "PENDING") {
      // Rekod cubaan
      await logAttempt({ userId: user.id, email, success: false, reason: "Menunggu kelulusan", ip, userAgent });
      // Pulangkan ralat 403
      return fail("Akaun anda masih menunggu kelulusan admin", 403);
    }
    // Akaun ditolak atau digantung
    if (user.status === "REJECTED" || user.status === "SUSPENDED") {
      // Rekod cubaan
      await logAttempt({ userId: user.id, email, success: false, reason: `Akaun ${user.status}`, ip, userAgent });
      // Pulangkan ralat 403
      return fail("Akaun anda tidak aktif. Sila hubungi admin.", 403);
    }

    // Kemas kini masa login & masa aktif terakhir
    await db()`UPDATE users SET last_login_at = now(), last_seen_at = now() WHERE id = ${user.id}`;
    // Rekod login berjaya
    await logAttempt({ userId: user.id, email, success: true, reason: null, ip, userAgent });

    // Cipta token sesi
    const token = await createSessionToken({ sub: user.id, role: user.role });
    // Bina respons berjaya dengan maklumat pengguna
    const response = ok({ user: toPublicUser(user) });
    // Letak token dalam cookie httpOnly
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    // Hantar respons
    return response;
  } catch (error) {
    // Ralat lain
    return serverError(error);
  }
}
