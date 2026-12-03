// =====================================================================
// LAYOUT HALAMAN AUTH (login & daftar) — kad di tengah skrin
// =====================================================================

// Import jenis ReactNode
import type { ReactNode } from "react";
// Import logo
import { Logo } from "@/components/Logo";
// Import butang dark mode
import { ThemeToggle } from "@/components/ThemeToggle";

// Komponen layout auth
export default function AuthLayout({ children }: { children: ReactNode }) {
  // Pulangkan susun atur
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-gold-50 to-stone-50 px-4 py-10 dark:from-neutral-900 dark:to-neutral-950">
      {/* Butang dark mode di penjuru kanan atas */}
      <ThemeToggle className="absolute right-3 top-3" />
      {/* Logo besar */}
      <div className="mb-8 text-center">
        <Logo size="lg" />
      </div>
      {/* Kotak borang (lebar maksimum supaya kemas di desktop) */}
      <div className="w-full max-w-sm">{children}</div>
      {/* Hak cipta kecil di bawah */}
      <p className="mt-8 text-xs text-stone-400">© {new Date().getFullYear()} SITI JEWELS</p>
    </div>
  );
}
