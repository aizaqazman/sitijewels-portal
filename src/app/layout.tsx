// =====================================================================
// ROOT LAYOUT — pembungkus utama untuk SEMUA halaman
// =====================================================================

// Import jenis metadata & viewport Next.js
import type { Metadata, Viewport } from "next";
// Import font Geist (fail font disertakan dalam pakej, tak perlu internet semasa build)
import { GeistSans } from "geist/font/sans";
// Import CSS global (Tailwind)
import "./globals.css";

// Maklumat halaman (tajuk tab browser, dsb.)
export const metadata: Metadata = {
  title: { default: "SITI JEWELS Portal", template: "%s | SITI JEWELS" }, // Tajuk tab
  description: "Portal staff & admin SITI JEWELS", // Penerangan
  appleWebApp: { capable: true, title: "SITI JEWELS", statusBarStyle: "default" }, // Boleh "Add to Home Screen" di iPhone
};

// Tetapan paparan telefon
export const viewport: Viewport = {
  width: "device-width", // Lebar ikut skrin telefon
  initialScale: 1, // Tiada zoom awal
  viewportFit: "cover", // Guna seluruh skrin (termasuk notch)
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" }, // Warna bar atas telefon (cerah)
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" }, // Warna bar atas telefon (gelap)
  ],
};

// Skrip kecil yang dijalankan SEBELUM halaman dipapar supaya tema gelap tidak "berkelip"
const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem('sj-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

// Komponen layout utama
export default function RootLayout({ children }: LayoutProps<"/">) {
  // Pulangkan struktur HTML asas
  return (
    // suppressHydrationWarning kerana class "dark" ditambah oleh skrip sebelum React
    <html lang="ms" className={`${GeistSans.variable} h-full`} suppressHydrationWarning>
      {/* Bahagian <head> */}
      <head>
        {/* Jalankan skrip tema seawal mungkin */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      {/* Badan halaman: isi halaman dimasukkan di sini */}
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
