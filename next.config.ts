// Import jenis (type) konfigurasi Next.js supaya ada auto-complete & semakan TypeScript
import type { NextConfig } from "next";

// Objek konfigurasi utama projek Next.js
const nextConfig: NextConfig = {
  // Tetapan Turbopack (bundler default Next.js 16)
  turbopack: {
    // Peraturan loader untuk jenis fail tertentu
    rules: {
      // Semua fail .css akan diproses oleh loader Tailwind CSS
      "*.css": {
        // Loader rasmi Tailwind untuk Turbopack
        loaders: ["@tailwindcss/turbopack"],
        // Hasil proses kekal sebagai fail CSS
        as: "*.css",
      },
    },
  },
};

// Eksport konfigurasi supaya Next.js boleh baca
export default nextConfig;
