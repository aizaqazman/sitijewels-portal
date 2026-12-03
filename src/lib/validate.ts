// =====================================================================
// FUNGSI SEMAKAN INPUT (VALIDATION)
// =====================================================================

// Import senarai outlet yang sah
import { OUTLETS } from "./constants";

// Bersihkan teks: buang ruang kosong di hujung & hadkan panjang
export function cleanText(value: unknown, maxLength = 200): string {
  // Jika bukan teks, pulangkan kosong
  if (typeof value !== "string") return "";
  // Buang ruang & potong jika terlalu panjang
  return value.trim().slice(0, maxLength);
}

// Semak format emel
export function isValidEmail(email: string): boolean {
  // Corak ringkas: ada @ dan titik selepasnya
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Semak kekuatan kata laluan; pulangkan mesej ralat atau null jika OK
export function passwordProblem(password: string): string | null {
  // Minimum 8 aksara
  if (password.length < 8) return "Kata laluan mesti sekurang-kurangnya 8 aksara";
  // Maksimum 72 aksara (had bcrypt)
  if (password.length > 72) return "Kata laluan terlalu panjang (maks 72 aksara)";
  // Mesti ada huruf
  if (!/[A-Za-z]/.test(password)) return "Kata laluan mesti ada huruf";
  // Mesti ada nombor
  if (!/[0-9]/.test(password)) return "Kata laluan mesti ada nombor";
  // Semua OK
  return null;
}

// Semak no. telefon Malaysia (pilihan); pulangkan TRUE jika kosong atau format OK
export function isValidPhone(phone: string): boolean {
  // Telefon tidak wajib
  if (!phone) return true;
  // Benarkan nombor, +, -, ruang; 9–15 digit
  return /^\+?[0-9\s-]{9,15}$/.test(phone);
}

// Semak outlet ada dalam senarai
export function isValidOutlet(outlet: string): boolean {
  // Cari dalam senarai OUTLETS
  return (OUTLETS as readonly string[]).includes(outlet);
}

// Semak format tarikh YYYY-MM-DD
export function isValidDate(value: string): boolean {
  // Mesti ikut corak & tarikh betul-betul wujud
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());
}

// Tukar input kepada nombor positif; pulangkan null jika tidak sah
export function toPositiveNumber(value: unknown): number | null {
  // Tukar teks / nombor kepada Number
  const num = typeof value === "number" ? value : Number(String(value ?? "").replace(/,/g, ""));
  // Mesti nombor sah & tidak negatif
  return Number.isFinite(num) && num >= 0 ? num : null;
}
