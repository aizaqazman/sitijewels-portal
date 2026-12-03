// =====================================================================
// API: /api/auth/logout — log keluar (padam cookie sesi)
//  - POST: dipanggil oleh butang Logout, pulangkan JSON
//  - GET : digunakan untuk redirect automatik bila sesi tidak sah
// =====================================================================

// Import NextResponse untuk bina respons & redirect
import { NextResponse } from "next/server";
// Import nama cookie sesi
import { SESSION_COOKIE } from "@/lib/constants";

// POST: log keluar biasa
export async function POST() {
  // Bina respons JSON berjaya
  const response = NextResponse.json({ ok: true, data: { message: "Berjaya log keluar" } });
  // Padam cookie sesi
  response.cookies.delete(SESSION_COOKIE);
  // Hantar respons
  return response;
}

// GET: padam cookie & bawa pengguna ke halaman login
export async function GET(request: Request) {
  // Bina URL halaman login dengan sebab "expired"
  const loginUrl = new URL("/login?reason=expired", request.url);
  // Bina respons redirect
  const response = NextResponse.redirect(loginUrl);
  // Padam cookie sesi
  response.cookies.delete(SESSION_COOKIE);
  // Hantar respons
  return response;
}
