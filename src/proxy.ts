// =====================================================================
// PROXY (dahulu dipanggil "middleware") — dijalankan sebelum setiap halaman
// Tugas: halang orang yang belum login daripada masuk portal,
//        dan halang staff biasa daripada masuk halaman /admin.
// NOTA: ini semakan pantas sahaja. Semakan sebenar (status akaun dari
//       database) tetap dibuat di layout portal & setiap API.
// =====================================================================

// Import NextResponse untuk redirect / teruskan request
import { NextResponse, type NextRequest } from "next/server";
// Import fungsi sahkan token sesi
import { verifySessionToken } from "@/lib/session";
// Import nama cookie sesi
import { SESSION_COOKIE } from "@/lib/constants";

// Halaman yang boleh dibuka tanpa login
const PUBLIC_PATHS = ["/login", "/register"];

// Fungsi proxy utama
export async function proxy(request: NextRequest) {
  // Laluan semasa, contoh "/dashboard"
  const { pathname } = request.nextUrl;
  // Sahkan token dalam cookie
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  // Adakah halaman ini halaman awam (login / daftar)?
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  // Halaman utama "/": hantar ke dashboard jika login, ke login jika tidak
  if (pathname === "/") {
    // Pilih destinasi
    return NextResponse.redirect(new URL(session ? "/dashboard" : "/login", request.url));
  }

  // Belum login & cuba buka halaman portal → hantar ke login
  if (!session && !isPublic) {
    // Bina URL login
    const loginUrl = new URL("/login", request.url);
    // Simpan halaman asal supaya boleh kembali selepas login
    loginUrl.searchParams.set("next", pathname);
    // Redirect
    return NextResponse.redirect(loginUrl);
  }

  // Sudah login tetapi buka halaman login/daftar → terus ke dashboard
  if (session && isPublic) {
    // Redirect ke dashboard
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Bukan admin cuba buka /admin → hantar ke dashboard
  if (session && pathname.startsWith("/admin") && session.role !== "ADMIN") {
    // Redirect ke dashboard
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Semua OK, teruskan ke halaman
  return NextResponse.next();
}

// Tentukan laluan mana proxy ini dijalankan
export const config = {
  // Semua laluan KECUALI api, fail statik Next.js, gambar & fail dalam /public
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt)$).*)"],
};
