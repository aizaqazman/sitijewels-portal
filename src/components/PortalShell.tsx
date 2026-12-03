// =====================================================================
// PORTAL SHELL — kerangka portal: sidebar, header telefon, nav bawah
//  - Telefon: sidebar jadi "drawer" (tekan ☰ untuk buka)
//  - Desktop: sidebar sentiasa di kiri
// =====================================================================

// Komponen ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useState, type ReactNode } from "react";
// Import Link & hook laluan semasa
import Link from "next/link";
// Import hook untuk tahu halaman semasa
import { usePathname } from "next/navigation";
// Import ikon-ikon
import {
  Calculator, // Kalkulator
  Coins, // Emas
  History, // Log
  ImageUp, // Upload gambar
  Home, // Utama
  LogOut, // Keluar
  Megaphone, // Promo
  Menu, // Hamburger
  Percent, // Kadar
  ShieldCheck, // Admin
  UserCircle, // Profil
  Users, // Pengguna
  X, // Tutup
  type LucideIcon, // Jenis ikon
} from "lucide-react";
// Import komponen logo
import { Logo } from "./Logo";
// Import butang dark mode
import { ThemeToggle } from "./ThemeToggle";
// Import fungsi gabung class & badge
import { Badge, cn } from "./ui";
// Import context pengguna
import { useUser } from "./UserContext";
// Import fungsi panggil API
import { apiFetch } from "@/lib/api-client";
// Import selang heartbeat
import { HEARTBEAT_INTERVAL_MS } from "@/lib/constants";

// Bentuk satu item menu
type NavItem = { href: string; label: string; short: string; icon: LucideIcon };

// Menu utama untuk semua staff
const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Utama", short: "Utama", icon: Home }, // Homepage
  { href: "/harga-emas", label: "Harga Emas Hari Ini", short: "Emas", icon: Coins }, // Harga emas
  { href: "/promosi", label: "Marketing News / Promo", short: "Promo", icon: Megaphone }, // Promo
  { href: "/kalkulator", label: "Kalkulator Ansuran", short: "Ansuran", icon: Calculator }, // Kalkulator
  { href: "/profil", label: "Profil Saya", short: "Profil", icon: UserCircle }, // Profil
];

// Menu tambahan untuk admin sahaja
const ADMIN_NAV: NavItem[] = [
  { href: "/admin/pengguna", label: "Urus Pengguna", short: "Pengguna", icon: Users }, // Lulus / gantung staff
  { href: "/admin/log-masuk", label: "Log Masuk & Online", short: "Log", icon: History }, // Siapa login
  { href: "/admin/harga-emas", label: "Upload Harga Emas", short: "Harga", icon: ImageUp }, // Upload gambar harga
  { href: "/admin/promosi", label: "Urus Promo / Berita", short: "Promo", icon: Megaphone }, // Urus promo
  { href: "/admin/ansuran", label: "Kadar Ansuran", short: "Kadar", icon: Percent }, // Set kadar
];

// Semak sama ada item menu aktif (halaman semasa)
function isActive(pathname: string, href: string): boolean {
  // Sama tepat atau sub-halaman
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Komponen utama kerangka portal
export function PortalShell({ children }: { children: ReactNode }) {
  // Pengguna semasa
  const { user } = useUser();
  // Laluan halaman semasa
  const pathname = usePathname();
  // Status drawer (telefon) terbuka / tertutup
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Status sedang log keluar
  const [loggingOut, setLoggingOut] = useState(false);

  // Tutup drawer setiap kali halaman bertukar
  useEffect(() => {
    // Tutup drawer
    setDrawerOpen(false);
  }, [pathname]);

  // Kunci scroll halaman belakang bila drawer terbuka
  useEffect(() => {
    // Set overflow body
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    // Pulihkan bila komponen ditutup
    return () => {
      // Buang kunci scroll
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Heartbeat: beritahu server "saya masih online" secara berkala
  useEffect(() => {
    // Fungsi hantar heartbeat (abaikan ralat rangkaian)
    const ping = () => apiFetch("/api/auth/me").catch(() => undefined);
    // Hantar sekali semasa buka portal
    void ping();
    // Ulang setiap beberapa minit
    const timer = setInterval(ping, HEARTBEAT_INTERVAL_MS);
    // Hentikan pemasa bila keluar portal
    return () => clearInterval(timer);
  }, []);

  // Fungsi log keluar
  async function handleLogout() {
    // Tandakan sedang proses
    setLoggingOut(true);
    // Panggil API logout (padam cookie)
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    // Pergi ke halaman login (reload penuh untuk kosongkan data)
    window.location.href = "/login";
  }

  // Kandungan sidebar (dikongsi antara drawer telefon & sidebar desktop)
  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Bahagian atas: logo */}
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        {/* Logo SITI JEWELS */}
        <Link href="/dashboard">
          <Logo />
        </Link>
        {/* Butang tutup (telefon sahaja) */}
        <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-2 hover:bg-stone-100 lg:hidden dark:hover:bg-neutral-800" aria-label="Tutup menu">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Kad ringkas pengguna */}
      <div className="mx-4 mb-3 flex items-center gap-3 rounded-2xl bg-gold-50 p-3 dark:bg-gold-900/20">
        {/* Bulatan huruf pertama nama */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-500 font-bold text-white">{user.name.charAt(0).toUpperCase()}</div>
        {/* Nama & outlet */}
        <div className="min-w-0">
          {/* Nama */}
          <p className="truncate text-sm font-semibold">{user.name}</p>
          {/* Outlet & badge admin */}
          <p className="flex items-center gap-1.5 truncate text-xs text-stone-500 dark:text-stone-400">
            {user.outlet ?? "—"}
            {user.role === "ADMIN" && <Badge color="gold">Admin</Badge>}
          </p>
        </div>
      </div>

      {/* Senarai menu (boleh scroll jika panjang) */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3">
        {/* Menu utama */}
        <NavList items={MAIN_NAV} pathname={pathname} />
        {/* Menu admin (hanya jika admin) */}
        {user.role === "ADMIN" && (
          <>
            {/* Tajuk kecil bahagian admin */}
            <p className="mb-1 mt-5 flex items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </p>
            {/* Senarai menu admin */}
            <NavList items={ADMIN_NAV} pathname={pathname} />
          </>
        )}
      </nav>

      {/* Bahagian bawah: dark mode & logout */}
      <div className="space-y-1 border-t border-stone-200 p-3 dark:border-neutral-800">
        {/* Butang dark mode */}
        <ThemeToggle withLabel className="w-full" />
        {/* Butang log keluar */}
        <button
          type="button" // Bukan submit
          onClick={handleLogout} // Log keluar bila ditekan
          disabled={loggingOut} // Lumpuh semasa proses
          className="inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          {/* Ikon keluar */}
          <LogOut className="h-5 w-5" />
          {/* Teks */}
          {loggingOut ? "Sedang keluar..." : "Log Keluar"}
        </button>
      </div>
    </div>
  );

  // Susun atur penuh portal
  return (
    <div className="min-h-dvh">
      {/* ===== SIDEBAR DESKTOP (skrin besar sahaja) ===== */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-stone-200 bg-white lg:block dark:border-neutral-800 dark:bg-neutral-900">{sidebarContent}</aside>

      {/* ===== DRAWER TELEFON ===== */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", drawerOpen ? "pointer-events-auto" : "pointer-events-none")}>
        {/* Latar gelap di belakang drawer (tekan untuk tutup) */}
        <div onClick={() => setDrawerOpen(false)} className={cn("absolute inset-0 bg-black/50 transition-opacity", drawerOpen ? "opacity-100" : "opacity-0")} />
        {/* Panel drawer yang meluncur dari kiri */}
        <aside className={cn("absolute inset-y-0 left-0 w-[85%] max-w-xs bg-white shadow-xl transition-transform duration-300 dark:bg-neutral-900", drawerOpen ? "translate-x-0" : "-translate-x-full")}>
          {sidebarContent}
        </aside>
      </div>

      {/* ===== HEADER ATAS (telefon sahaja) ===== */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-stone-200 bg-white/90 px-2 backdrop-blur lg:hidden dark:border-neutral-800 dark:bg-neutral-900/90">
        {/* Butang buka menu */}
        <button type="button" onClick={() => setDrawerOpen(true)} className="rounded-xl p-2.5 hover:bg-stone-100 dark:hover:bg-neutral-800" aria-label="Buka menu">
          <Menu className="h-6 w-6" />
        </button>
        {/* Logo di tengah */}
        <Link href="/dashboard">
          <Logo subtitle={false} />
        </Link>
        {/* Butang dark mode */}
        <ThemeToggle />
      </header>

      {/* ===== KANDUNGAN HALAMAN ===== */}
      <main className="px-4 pb-28 pt-4 lg:ml-72 lg:px-8 lg:pb-10 lg:pt-8">
        {/* Hadkan lebar supaya kemas di skrin besar */}
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      {/* ===== NAV BAWAH (telefon sahaja) — akses pantas ===== */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur lg:hidden dark:border-neutral-800 dark:bg-neutral-900/95">
        {/* 5 butang sebaris */}
        <div className="grid grid-cols-5">
          {/* Ulang setiap item menu utama */}
          {MAIN_NAV.map((item) => {
            // Ikon item
            const Icon = item.icon;
            // Adakah aktif?
            const active = isActive(pathname, item.href);
            // Pulangkan pautan
            return (
              <Link
                key={item.href} // Kunci unik
                href={item.href} // Destinasi
                className={cn("flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium", active ? "text-gold-600 dark:text-gold-400" : "text-stone-500 dark:text-stone-400")}
              >
                {/* Ikon */}
                <Icon className="h-5 w-5" />
                {/* Label pendek */}
                {item.short}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// Komponen senarai pautan menu sidebar
function NavList({ items, pathname }: { items: NavItem[]; pathname: string }) {
  // Pulangkan senarai
  return (
    <ul className="space-y-1">
      {/* Ulang setiap item */}
      {items.map((item) => {
        // Ikon item
        const Icon = item.icon;
        // Adakah aktif?
        const active = isActive(pathname, item.href);
        // Pulangkan satu baris menu
        return (
          <li key={item.href}>
            {/* Pautan menu */}
            <Link
              href={item.href} // Destinasi
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition", // Gaya asas
                active
                  ? "bg-gold-500 text-white shadow-sm" // Gaya aktif
                  : "text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-neutral-800", // Gaya biasa
              )}
            >
              {/* Ikon */}
              <Icon className="h-5 w-5 shrink-0" />
              {/* Label */}
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
