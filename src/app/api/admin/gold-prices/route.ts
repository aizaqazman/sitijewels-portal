// =====================================================================
// API ADMIN: /api/admin/gold-prices
//  - GET : senarai kemas kini harga (termasuk tarikh masa depan)
//  - POST: upload gambar harga emas baharu (multipart/form-data)
//          Medan: date, note, images (fail, boleh banyak), widths, heights
// =====================================================================

// Import fungsi jana UUID
import { randomUUID } from "node:crypto";
// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, serverError } from "@/lib/http";
// Import query harga emas
import { getGoldPricePosts } from "@/lib/queries";
// Import fungsi semakan input
import { cleanText, isValidDate } from "@/lib/validate";
// Import fungsi kenal pasti jenis gambar
import { detectImageType, toDimension } from "@/lib/image";
// Import had saiz & bilangan
import { GOLD_IMAGE_RETENTION_DAYS, MAX_GOLD_IMAGE_BYTES, MAX_GOLD_IMAGES, MAX_GOLD_UPLOAD_BYTES } from "@/lib/constants";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Admin nampak 20 kemas kini terkini termasuk tarikh masa depan
    return ok(await getGoldPricePosts({ limit: 20, includeFuture: true }));
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}

// Fungsi POST — upload gambar
export async function POST(request: Request) {
  // ID post (disimpan di luar try supaya boleh dibersihkan jika gagal separuh jalan)
  let postId: string | null = null;
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { user, error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;

    // Baca borang multipart (fail + teks)
    let form: FormData;
    // Cuba baca borang
    try {
      // Baca body sebagai FormData
      form = await request.formData();
    } catch {
      // Body rosak / terlalu besar
      return fail("Gagal membaca fail. Pastikan saiz gambar tidak terlalu besar.");
    }

    // Tarikh harga
    const date = cleanText(form.get("date"), 10);
    // Catatan (pilihan)
    const note = cleanText(form.get("note"), 300);
    // Senarai fail gambar
    const files = form.getAll("images").filter((f): f is File => typeof f !== "string");
    // Senarai lebar (ikut susunan fail)
    const widths = form.getAll("widths");
    // Senarai tinggi (ikut susunan fail)
    const heights = form.getAll("heights");

    // Semak tarikh
    if (!isValidDate(date)) return fail("Tarikh tidak sah");
    // Mesti ada sekurang-kurangnya satu gambar
    if (files.length === 0) return fail("Sila pilih sekurang-kurangnya satu gambar");
    // Hadkan bilangan gambar
    if (files.length > MAX_GOLD_IMAGES) return fail(`Maksimum ${MAX_GOLD_IMAGES} gambar bagi setiap kemas kini`);

    // Senarai gambar yang sudah disemak
    const images: { mime: string; bytes: Buffer; width: number | null; height: number | null }[] = [];
    // Jumlah saiz semua gambar
    let total = 0;
    // Semak setiap fail
    for (const [index, file] of files.entries()) {
      // Had saiz satu gambar
      if (file.size > MAX_GOLD_IMAGE_BYTES) return fail(`Gambar ${index + 1} terlalu besar (maks 2 MB)`);
      // Baca kandungan fail
      const bytes = Buffer.from(await file.arrayBuffer());
      // Kenal pasti jenis sebenar daripada kandungan fail
      const mime = detectImageType(bytes);
      // Tolak jika bukan JPG / PNG / WEBP
      if (!mime) return fail(`Gambar ${index + 1} bukan JPG, PNG atau WEBP`);
      // Tambah ke jumlah saiz
      total += bytes.length;
      // Simpan dalam senarai
      images.push({ mime, bytes, width: toDimension(widths[index]), height: toDimension(heights[index]) });
    }
    // Had jumlah saiz satu upload
    if (total > MAX_GOLD_UPLOAD_BYTES) return fail("Jumlah saiz gambar terlalu besar (maks 4 MB). Kurangkan bilangan gambar.");

    // Jana ID post terlebih dahulu (supaya gambar boleh dirujuk)
    postId = randomUUID();
    // Simpan maklumat kemas kini
    await db()`
      INSERT INTO gold_price_posts (id, price_date, note, created_by)
      VALUES (${postId}::uuid, ${date}::date, ${note || null}, ${user.id})
    `;
    // Simpan setiap gambar satu persatu (elak satu request terlalu besar ke database)
    for (const [index, img] of images.entries()) {
      // Masukkan gambar (dihantar sebagai base64, ditukar kepada bait oleh Postgres)
      await db()`
        INSERT INTO gold_price_images (post_id, sort_order, mime_type, width, height, size_bytes, data)
        VALUES (${postId}::uuid, ${index}, ${img.mime}, ${img.width}, ${img.height}, ${img.bytes.length},
                decode(${img.bytes.toString("base64")}, 'base64'))
      `;
    }

    // Kemas (cleanup): padam kemas kini yang terlalu lama untuk jimat storan,
    // tetapi SENTIASA simpan 5 kemas kini terkini walaupun sudah lama
    await db()`
      DELETE FROM gold_price_posts
      WHERE created_at < now() - make_interval(days => ${GOLD_IMAGE_RETENTION_DAYS})
        AND id NOT IN (
          SELECT id FROM gold_price_posts ORDER BY price_date DESC, created_at DESC LIMIT 5
        )
    `;

    // Berjaya (201 = dicipta)
    return ok({ message: `${images.length} gambar harga emas dimuat naik`, id: postId }, 201);
  } catch (err) {
    // Jika gagal separuh jalan, padam post supaya tiada kemas kini tanpa gambar
    if (postId) await db()`DELETE FROM gold_price_posts WHERE id = ${postId}::uuid`.catch(() => undefined);
    // Ralat lain
    return serverError(err);
  }
}
