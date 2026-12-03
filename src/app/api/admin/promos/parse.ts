// =====================================================================
// Fungsi bantu: semak & bersihkan data borang promo (guna oleh POST & PATCH)
// =====================================================================

// Import fungsi semakan input
import { cleanText, isValidDate } from "@/lib/validate";
// Import jenis kategori promo
import type { PromoCategory } from "@/lib/types";

// Bentuk data promo yang sudah dibersihkan
export type PromoInput = {
  title: string; // Tajuk
  content: string; // Isi
  imageUrl: string | null; // Gambar
  category: PromoCategory; // Kategori
  startDate: string | null; // Tarikh mula
  endDate: string | null; // Tarikh tamat
  isPinned: boolean; // Pin
  isPublished: boolean; // Terbit
};

// Semak data; pulangkan { data } jika OK atau { error } jika ada masalah
export function parsePromo(body: Record<string, unknown>): { data: PromoInput; error: null } | { data: null; error: string } {
  // Tajuk
  const title = cleanText(body.title, 150);
  // Isi (benarkan panjang)
  const content = cleanText(body.content, 5000);
  // Pautan gambar
  const imageUrl = cleanText(body.imageUrl, 500);
  // Kategori (default PROMO)
  const category: PromoCategory = body.category === "NEWS" ? "NEWS" : "PROMO";
  // Tarikh mula
  const startDate = cleanText(body.startDate, 10);
  // Tarikh tamat
  const endDate = cleanText(body.endDate, 10);

  // Tajuk wajib
  if (title.length < 3) return { data: null, error: "Tajuk terlalu pendek" };
  // Isi wajib
  if (!content) return { data: null, error: "Sila isi kandungan" };
  // Pautan gambar mesti bermula http(s)
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) return { data: null, error: "Pautan gambar mesti bermula dengan https://" };
  // Semak format tarikh mula
  if (startDate && !isValidDate(startDate)) return { data: null, error: "Tarikh mula tidak sah" };
  // Semak format tarikh tamat
  if (endDate && !isValidDate(endDate)) return { data: null, error: "Tarikh tamat tidak sah" };
  // Tarikh tamat tidak boleh sebelum tarikh mula
  if (startDate && endDate && endDate < startDate) return { data: null, error: "Tarikh tamat mesti selepas tarikh mula" };

  // Pulangkan data bersih
  return {
    data: {
      title, // Tajuk
      content, // Isi
      imageUrl: imageUrl || null, // Gambar atau null
      category, // Kategori
      startDate: startDate || null, // Tarikh mula atau null
      endDate: endDate || null, // Tarikh tamat atau null
      isPinned: body.isPinned === true, // Pin
      isPublished: body.isPublished !== false, // Default terbit
    },
    error: null, // Tiada ralat
  };
}
