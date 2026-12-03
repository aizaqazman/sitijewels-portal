// =====================================================================
// FUNGSI BANTU GAMBAR (SERVER) — kenal pasti jenis fail sebenar
// =====================================================================

// Fail ini hanya untuk server
import "server-only";

// Jenis gambar yang dibenarkan
export type AllowedImageType = "image/jpeg" | "image/png" | "image/webp";

// Kenal pasti jenis gambar daripada "tandatangan" bait pertama fail.
// Ini lebih selamat daripada percaya nama fail / jenis yang dihantar browser.
export function detectImageType(bytes: Uint8Array): AllowedImageType | null {
  // JPEG bermula dengan FF D8 FF
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  // PNG bermula dengan 89 50 4E 47 ("‰PNG")
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  // WEBP: "RIFF" pada bait 0–3 dan "WEBP" pada bait 8–11
  if (
    bytes.length > 12 && // Cukup panjang
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && // "RIFF"
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 // "WEBP"
  ) {
    // Sah sebagai WEBP
    return "image/webp";
  }
  // Jenis lain (HEIC, GIF, PDF, dsb.) tidak dibenarkan
  return null;
}

// Tukar nilai borang kepada nombor dimensi yang munasabah (atau null)
export function toDimension(value: FormDataEntryValue | null | undefined): number | null {
  // Tukar kepada nombor bulat
  const num = Math.round(Number(value));
  // Mesti antara 1 hingga 20,000 piksel
  return Number.isFinite(num) && num > 0 && num <= 20000 ? num : null;
}
