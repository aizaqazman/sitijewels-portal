// =====================================================================
// LOGO SITI JEWELS — dipaparkan di bahagian atas sidebar & halaman login
// Untuk guna logo gambar: letak fail di /public/logo.png, kemudian
// tukar USE_IMAGE_LOGO kepada true.
// =====================================================================

// Import komponen gambar Next.js (auto optimum)
import Image from "next/image";
// Import fungsi gabung class
import { cn } from "./ui";

// Tukar kepada true selepas letak /public/logo.png
const USE_IMAGE_LOGO = false;

// Komponen logo
export function Logo({ size = "md", subtitle = true }: { size?: "md" | "lg"; subtitle?: boolean }) {
  // Jika guna logo gambar
  if (USE_IMAGE_LOGO) {
    // Papar gambar logo
    return <Image src="/logo.png" alt="SITI JEWELS" width={size === "lg" ? 200 : 140} height={size === "lg" ? 60 : 42} priority />;
  }
  // Jika tiada gambar, papar logo tulisan
  return (
    <div className="leading-none">
      {/* Tulisan SITI JEWELS dengan warna emas bergradien */}
      <span
        className={cn(
          "bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 bg-clip-text font-serif font-bold tracking-[0.18em] text-transparent", // Gaya emas
          size === "lg" ? "text-3xl" : "text-xl", // Saiz
        )}
      >
        SITI JEWELS
      </span>
      {/* Subtajuk kecil */}
      {subtitle && <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.3em] text-stone-500 dark:text-stone-400">Portal Staff</span>}
    </div>
  );
}
