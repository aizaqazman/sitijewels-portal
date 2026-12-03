// Import fungsi konfigurasi ESLint
import { defineConfig, globalIgnores } from "eslint/config";
// Import peraturan rasmi Next.js (prestasi & Core Web Vitals)
import nextVitals from "eslint-config-next/core-web-vitals";
// Import peraturan TypeScript untuk Next.js
import nextTs from "eslint-config-next/typescript";

// Konfigurasi ESLint projek
const eslintConfig = defineConfig([
  // Guna peraturan Next.js
  ...nextVitals,
  // Guna peraturan TypeScript
  ...nextTs,
  // Peraturan tambahan projek ini
  {
    rules: {
      // Portal ini sengaja ambil data / set pilihan awal di dalam useEffect — tukar kepada amaran sahaja
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Folder yang tidak perlu disemak
  globalIgnores([
    ".next/**", // Hasil build
    "out/**", // Hasil export
    "build/**", // Hasil build lain
    "next-env.d.ts", // Fail jana automatik
  ]),
]);

// Eksport konfigurasi
export default eslintConfig;
