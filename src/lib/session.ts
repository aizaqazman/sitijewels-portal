// =====================================================================
// SESI LOGIN (JWT) — fail ini ringan, boleh digunakan dalam proxy.ts
// =====================================================================

// Import fungsi cipta & sahkan JWT daripada library "jose"
import { SignJWT, jwtVerify } from "jose";
// Import jenis peranan pengguna
import type { Role } from "./types";
// Import tempoh sah sesi
import { SESSION_MAX_AGE_SECONDS } from "./constants";

// Data yang disimpan di dalam token sesi
export type SessionPayload = {
  sub: string; // ID pengguna ("subject")
  role: Role; // Peranan pengguna (untuk semakan pantas)
};

// Dapatkan kunci rahsia untuk tandatangan token
function getSecretKey(): Uint8Array {
  // Baca JWT_SECRET dari fail .env
  const secret = process.env.JWT_SECRET;
  // Wajib ada & cukup panjang supaya selamat
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET mesti diset (sekurang-kurangnya 32 aksara)");
  // Tukar teks kepada bytes (format yang jose perlukan)
  return new TextEncoder().encode(secret);
}

// Cipta token sesi selepas login berjaya
export async function createSessionToken(payload: SessionPayload): Promise<string> {
  // Bina JWT baharu dengan data peranan
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" }) // Algoritma tandatangan HS256
    .setSubject(payload.sub) // Simpan ID pengguna
    .setIssuedAt() // Masa token dicipta
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`) // Token tamat selepas 7 hari
    .sign(getSecretKey()); // Tandatangan dengan kunci rahsia
}

// Sahkan token sesi; pulangkan data jika sah, null jika tidak
export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  // Jika tiada token, terus pulangkan null
  if (!token) return null;
  // Cuba sahkan token
  try {
    // Semak tandatangan & tarikh tamat
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
    // Pastikan data penting wujud
    if (typeof payload.sub !== "string" || (payload.role !== "STAFF" && payload.role !== "ADMIN")) return null;
    // Pulangkan data sesi
    return { sub: payload.sub, role: payload.role };
  } catch {
    // Token rosak / tamat tempoh / dipalsukan
    return null;
  }
}
