// =====================================================================
// MAMPAT GAMBAR DI TELEFON ADMIN SEBELUM UPLOAD
// Gambar besar (contoh 5 MB dari kamera) dikecilkan supaya upload laju
// dan tidak melebihi had saiz Vercel. Tulisan dalam jadual kekal jelas.
// =====================================================================

// Import had dimensi
import { GOLD_IMAGE_MAX_DIMENSION } from "./constants";

// Hasil mampatan
export type PreparedImage = {
  blob: Blob; // Fail gambar yang akan dihantar
  width: number; // Lebar akhir (piksel)
  height: number; // Tinggi akhir (piksel)
  previewUrl: string; // URL sementara untuk pratonton dalam borang
  name: string; // Nama fail asal (untuk paparan)
};

// Saiz fail yang dianggap "sudah kecil" — tidak perlu dimampatkan (900 KB)
const SMALL_FILE_BYTES = 900 * 1024;

// Sediakan satu gambar untuk upload
export async function prepareImage(file: File): Promise<PreparedImage> {
  // Buka gambar supaya boleh baca saiz & lukis semula
  let bitmap: ImageBitmap;
  // Cuba buka gambar
  try {
    // Buka fail sebagai gambar
    bitmap = await createImageBitmap(file);
  } catch {
    // Format tidak disokong (contoh HEIC di sesetengah browser)
    throw new Error(`"${file.name}" tidak dapat dibuka. Sila guna gambar JPG atau PNG (screenshot juga boleh).`);
  }
  // Lebar asal
  const { width, height } = bitmap;
  // Jenis asal yang boleh terus diterima server
  const acceptedType = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  // Jika fail sudah kecil & dimensi munasabah, hantar fail asal (screenshot PNG kekal tajam)
  if (acceptedType && file.size <= SMALL_FILE_BYTES && Math.max(width, height) <= GOLD_IMAGE_MAX_DIMENSION) {
    // Tutup bitmap untuk jimat memori
    bitmap.close();
    // Pulangkan fail asal
    return { blob: file, width, height, previewUrl: URL.createObjectURL(file), name: file.name };
  }
  // Kira skala supaya sisi terpanjang tidak melebihi had
  const scale = Math.min(1, GOLD_IMAGE_MAX_DIMENSION / Math.max(width, height));
  // Lebar baharu
  const outW = Math.round(width * scale);
  // Tinggi baharu
  const outH = Math.round(height * scale);
  // Cipta kanvas untuk lukis semula gambar
  const canvas = document.createElement("canvas");
  // Set lebar kanvas
  canvas.width = outW;
  // Set tinggi kanvas
  canvas.height = outH;
  // Dapatkan alat lukis 2D
  const ctx = canvas.getContext("2d");
  // Jika browser tidak sokong kanvas
  if (!ctx) throw new Error("Browser tidak menyokong pemprosesan gambar");
  // Latar putih (untuk PNG lutsinar supaya tidak jadi hitam dalam JPEG)
  ctx.fillStyle = "#ffffff";
  // Isi latar
  ctx.fillRect(0, 0, outW, outH);
  // Lukis gambar pada saiz baharu
  ctx.drawImage(bitmap, 0, 0, outW, outH);
  // Tutup bitmap
  bitmap.close();
  // Tukar kanvas kepada JPEG kualiti 85% (tulisan masih jelas)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  // Jika gagal
  if (!blob) throw new Error(`Gagal memproses "${file.name}"`);
  // Pulangkan hasil
  return { blob, width: outW, height: outH, previewUrl: URL.createObjectURL(blob), name: file.name };
}

// Tukar saiz bait kepada teks mudah dibaca, contoh "350 KB"
export function formatBytes(bytes: number): string {
  // Kurang 1 MB → KB
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  // 1 MB ke atas → MB dengan 1 titik perpuluhan
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
