// =====================================================================
// BUTANG DARK MODE — tukar antara tema cerah & gelap
// Pilihan disimpan dalam localStorage supaya kekal bila buka semula.
// =====================================================================

// Komponen ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useState } from "react";
// Import ikon bulan & matahari
import { Moon, Sun } from "lucide-react";
// Import fungsi gabung class
import { cn } from "./ui";

// Komponen butang tema; "withLabel" = papar teks sekali (untuk sidebar)
export function ThemeToggle({ withLabel = false, className }: { withLabel?: boolean; className?: string }) {
  // Simpan sama ada tema gelap aktif
  const [isDark, setIsDark] = useState(false);

  // Bila komponen dibuka, baca tema semasa daripada <html>
  useEffect(() => {
    // Semak class "dark" pada <html>
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  // Fungsi tukar tema
  function toggle() {
    // Tema baharu ialah lawan tema sekarang
    const next = !isDark;
    // Tambah / buang class "dark" pada <html>
    document.documentElement.classList.toggle("dark", next);
    // Simpan pilihan dalam localStorage
    try {
      // Simpan "dark" atau "light"
      localStorage.setItem("sj-theme", next ? "dark" : "light");
    } catch {
      // Abaikan jika localStorage tidak dibenarkan (mod incognito)
    }
    // Kemas kini state
    setIsDark(next);
  }

  // Pulangkan butang
  return (
    <button
      type="button" // Bukan submit
      onClick={toggle} // Tukar tema bila ditekan
      aria-label="Tukar tema gelap / cerah" // Untuk pembaca skrin
      className={cn(
        "inline-flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-neutral-800", // Gaya
        className, // Class tambahan
      )}
    >
      {/* Ikon: matahari bila gelap, bulan bila cerah */}
      {isDark ? <Sun className="h-5 w-5 text-gold-400" /> : <Moon className="h-5 w-5" />}
      {/* Label teks (jika diminta) */}
      {withLabel && <span>{isDark ? "Mod Cerah" : "Mod Gelap"}</span>}
    </button>
  );
}
