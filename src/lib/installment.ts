// =====================================================================
// FORMULA KALKULATOR ANSURAN (dikongsi oleh frontend & backend)
// =====================================================================

// Import jenis "RateType" (TOTAL / MONTHLY)
import type { RateType } from "./types";

// Input yang diperlukan untuk kira ansuran
export type InstallmentInput = {
  price: number; // Harga barang (RM)
  months: number; // Tempoh ansuran (bulan)
  rate: number; // Kadar caj (%)
  rateType: RateType; // TOTAL = % sekali sahaja, MONTHLY = % setiap bulan
};

// Hasil pengiraan ansuran
export type InstallmentResult = {
  charge: number; // Jumlah caj / faedah (RM)
  total: number; // Jumlah keseluruhan perlu dibayar (RM)
  monthly: number; // Bayaran sebulan (RM)
  effectiveRate: number; // Jumlah peratus caj keseluruhan (%)
};

// Fungsi bantu: bundarkan nombor kepada 2 titik perpuluhan (sen)
export function round2(value: number): number {
  // Tambah Number.EPSILON untuk elak ralat bundar (contoh 1.005)
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Fungsi utama: kira bayaran ansuran sebulan
export function calculateInstallment(input: InstallmentInput): InstallmentResult {
  // Pastikan harga ialah nombor positif, jika tidak anggap 0
  const price = Number.isFinite(input.price) && input.price > 0 ? input.price : 0;
  // Pastikan bilangan bulan sekurang-kurangnya 1
  const months = Math.max(1, Math.floor(input.months || 1));
  // Pastikan kadar tidak negatif
  const rate = Math.max(0, input.rate || 0);
  // Kira peratus keseluruhan: MONTHLY darab bulan, TOTAL guna terus
  const effectiveRate = input.rateType === "MONTHLY" ? rate * months : rate;
  // Kira jumlah caj dalam RM
  const charge = round2((price * effectiveRate) / 100);
  // Jumlah perlu dibayar = harga + caj
  const total = round2(price + charge);
  // Bayaran sebulan = jumlah ÷ bilangan bulan
  const monthly = round2(total / months);
  // Pulangkan semua hasil
  return { charge, total, monthly, effectiveRate: round2(effectiveRate) };
}
