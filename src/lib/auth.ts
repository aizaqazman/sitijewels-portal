// =====================================================================
// AUTH (SERVER SAHAJA) — hash password, baca pengguna semasa, kawalan akses
// =====================================================================

// Pastikan fail ini tidak dihantar ke browser
import "server-only";
// Import bcrypt untuk hash & semak kata laluan
import bcrypt from "bcryptjs";
// Import fungsi baca cookie dari Next.js
import { cookies } from "next/headers";
// Import sambungan database
import { db } from "./db";
// Import fungsi sahkan token sesi
import { verifySessionToken } from "./session";
// Import nama cookie & tempoh sesi
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./constants";
// Import jenis data pengguna
import type { PublicUser, Role, UserStatus } from "./types";
// Import fungsi respons ralat
import { fail } from "./http";

// Bentuk baris pengguna seperti yang datang dari database
export type UserRow = {
  id: string; // ID pengguna
  name: string; // Nama
  email: string; // Emel
  phone: string | null; // Telefon
  outlet: string | null; // Outlet
  password_hash: string; // Hash kata laluan
  role: Role; // Peranan
  status: UserStatus; // Status
  created_at: string | Date; // Tarikh daftar
};

// Tukar baris database kepada objek selamat untuk frontend (buang password_hash)
export function toPublicUser(row: UserRow): PublicUser {
  // Pulangkan hanya medan yang selamat
  return {
    id: row.id, // ID
    name: row.name, // Nama
    email: row.email, // Emel
    phone: row.phone, // Telefon
    outlet: row.outlet, // Outlet
    role: row.role, // Peranan
    status: row.status, // Status
    createdAt: new Date(row.created_at).toISOString(), // Tukar tarikh ke format ISO
  };
}

// Hash kata laluan sebelum disimpan dalam database
export async function hashPassword(plain: string): Promise<string> {
  // Kos 10 = seimbang antara keselamatan & kelajuan
  return bcrypt.hash(plain, 10);
}

// Bandingkan kata laluan yang ditaip dengan hash dalam database
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  // Pulangkan TRUE jika sepadan
  return bcrypt.compare(plain, hash);
}

// Tetapan cookie sesi (digunakan semasa login)
export function sessionCookieOptions() {
  // Pulangkan objek tetapan cookie
  return {
    httpOnly: true, // JavaScript di browser tidak boleh baca cookie (lebih selamat)
    secure: process.env.NODE_ENV === "production", // Hanya HTTPS bila di production
    sameSite: "lax" as const, // Lindungi daripada serangan CSRF asas
    path: "/", // Cookie sah untuk semua laman
    maxAge: SESSION_MAX_AGE_SECONDS, // Tamat selepas 7 hari
  };
}

// Dapatkan pengguna yang sedang login (atau null jika tiada / tidak sah)
export async function getCurrentUser(): Promise<PublicUser | null> {
  // Baca semua cookie dari request
  const cookieStore = await cookies();
  // Sahkan token sesi daripada cookie
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  // Jika token tidak sah, pengguna belum login
  if (!session) return null;
  // Cari pengguna dalam database ikut ID dalam token
  const rows = (await db()`
    SELECT id, name, email, phone, outlet, password_hash, role, status, created_at
    FROM users
    WHERE id = ${session.sub}
    LIMIT 1
  `) as UserRow[];
  // Ambil baris pertama
  const row = rows[0];
  // Jika akaun sudah dipadam ATAU bukan APPROVED (contoh digantung), anggap tidak login
  if (!row || row.status !== "APPROVED") return null;
  // Pulangkan maklumat selamat
  return toPublicUser(row);
}

// Jenis hasil semakan akses untuk API
type GuardResult = { user: PublicUser; error: null } | { user: null; error: Response };

// Semak pengguna login (dan admin jika perlu) — guna di setiap API yang dilindungi
export async function requireUser(requiredRole?: Role): Promise<GuardResult> {
  // Dapatkan pengguna semasa
  const user = await getCurrentUser();
  // Jika belum login, pulangkan ralat 401
  if (!user) return { user: null, error: fail("Sila log masuk semula", 401) };
  // Jika perlukan ADMIN tetapi pengguna bukan admin, pulangkan ralat 403
  if (requiredRole === "ADMIN" && user.role !== "ADMIN") return { user: null, error: fail("Akses admin sahaja", 403) };
  // Semua OK
  return { user, error: null };
}
