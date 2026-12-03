// =====================================================================
// FUNGSI BANTU UNTUK API (respons JSON, baca body, IP)
// =====================================================================

// Import NextResponse untuk bina respons API
import { NextResponse } from "next/server";

// Respons berjaya dengan data JSON
export function ok<T>(data: T, status = 200) {
  // Bungkus data dalam { ok: true, data }
  return NextResponse.json({ ok: true, data }, { status });
}

// Respons gagal dengan mesej ralat
export function fail(message: string, status = 400) {
  // Bungkus mesej dalam { ok: false, error }
  return NextResponse.json({ ok: false, error: message }, { status });
}

// Baca body JSON dengan selamat (pulangkan objek kosong jika rosak)
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  // Cuba tukar body kepada JSON
  try {
    // Baca body
    const body = await request.json();
    // Pastikan ia objek biasa
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  } catch {
    // Body kosong / bukan JSON
    return {};
  }
}

// Dapatkan alamat IP pengguna daripada header (Vercel letak dalam x-forwarded-for)
export function getClientIp(request: Request): string | null {
  // Baca header x-forwarded-for
  const forwarded = request.headers.get("x-forwarded-for");
  // Ambil IP pertama dalam senarai
  if (forwarded) return forwarded.split(",")[0].trim();
  // Cuba header x-real-ip pula
  return request.headers.get("x-real-ip");
}

// Respons ralat server umum (log ralat sebenar untuk developer)
export function serverError(error: unknown) {
  // Cetak ralat dalam log server (Vercel > Logs)
  console.error("[API ERROR]", error);
  // Jangan dedahkan butiran ralat kepada pengguna
  return fail("Ralat pada server. Sila cuba lagi.", 500);
}
