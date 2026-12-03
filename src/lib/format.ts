// =====================================================================
// FUNGSI FORMAT (tarikh, masa, wang) — waktu Malaysia
// =====================================================================

// Zon waktu Malaysia
const TZ = "Asia/Kuala_Lumpur";

// Dapatkan tarikh hari ini (YYYY-MM-DD) ikut waktu Malaysia
export function todayMY(): string {
  // Locale "en-CA" memberi format YYYY-MM-DD secara terus
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

// Format nombor kepada wang Ringgit, contoh: RM 1,234.50
export function formatRM(value: number | null | undefined): string {
  // Jika tiada nilai, papar tanda sengkang
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  // Format dengan 2 titik perpuluhan & pemisah ribu
  return `RM ${value.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Format tarikh (YYYY-MM-DD atau ISO) kepada contoh: 1 Dis 2026
export function formatDate(value: string | null | undefined): string {
  // Jika kosong, papar sengkang
  if (!value) return "—";
  // Jika hanya tarikh (tanpa masa), tambah jam 12 tengah hari supaya tak lari hari
  const date = value.length === 10 ? new Date(`${value}T12:00:00+08:00`) : new Date(value);
  // Format dalam Bahasa Melayu
  return new Intl.DateTimeFormat("ms-MY", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }).format(date);
}

// Format tarikh + masa, contoh: 1 Dis 2026, 4:37 PTG
export function formatDateTime(value: string | null | undefined): string {
  // Jika kosong, papar sengkang
  if (!value) return "—";
  // Format tarikh & masa dalam Bahasa Melayu
  return new Intl.DateTimeFormat("ms-MY", {
    timeZone: TZ, // Waktu Malaysia
    day: "numeric", // Hari
    month: "short", // Bulan ringkas
    year: "numeric", // Tahun
    hour: "numeric", // Jam
    minute: "2-digit", // Minit
  }).format(new Date(value));
}

// Papar masa relatif, contoh: "5 minit lalu"
export function timeAgo(value: string | null | undefined): string {
  // Jika kosong, bermakna belum pernah
  if (!value) return "Belum pernah";
  // Beza masa dalam saat
  const diffSec = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  // Kurang 1 minit
  if (diffSec < 60) return "Baru sahaja";
  // Kurang 1 jam
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} minit lalu`;
  // Kurang 1 hari
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  // Kurang 1 minggu
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} hari lalu`;
  // Lebih lama: papar tarikh penuh
  return formatDateTime(value);
}

// Teka jenis peranti daripada user-agent (untuk log login)
export function describeDevice(userAgent: string | null): string {
  // Jika tiada maklumat
  if (!userAgent) return "Tidak diketahui";
  // Semak iPhone / iPad
  if (/iPhone|iPad/i.test(userAgent)) return "iPhone / iPad";
  // Semak Android
  if (/Android/i.test(userAgent)) return "Android";
  // Semak Windows
  if (/Windows/i.test(userAgent)) return "Windows PC";
  // Semak Mac
  if (/Macintosh|Mac OS/i.test(userAgent)) return "Mac";
  // Lain-lain
  return "Peranti lain";
}
