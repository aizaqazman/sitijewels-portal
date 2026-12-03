// =====================================================================
// API: GET /api/gold-prices/images/[id] — papar fail gambar harga emas
// Hanya pengguna yang login boleh lihat gambar.
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, serverError } from "@/lib/http";

// Fungsi GET
export async function GET(_request: Request, ctx: RouteContext<"/api/gold-prices/images/[id]">) {
  // Tangkap ralat
  try {
    // Pastikan pengguna sudah login
    const { error } = await requireUser();
    // Jika belum login, pulangkan ralat
    if (error) return error;
    // Ambil ID gambar dari URL
    const { id } = await ctx.params;
    // Semak format UUID supaya query tidak ralat
    if (!/^[0-9a-f-]{36}$/i.test(id)) return fail("Gambar tidak dijumpai", 404);
    // Ambil jenis fail & kandungan (dalam base64 supaya mudah ditukar semula)
    const rows = (await db()`
      SELECT mime_type, encode(data, 'base64') AS b64
      FROM gold_price_images
      WHERE id = ${id}::uuid
      LIMIT 1
    `) as { mime_type: string; b64: string }[];
    // Jika tiada, pulangkan 404
    if (!rows[0]) return fail("Gambar tidak dijumpai", 404);
    // Tukar base64 kembali kepada bait gambar (buang baris baharu yang Postgres tambah)
    const bytes = Buffer.from(rows[0].b64.replace(/\s/g, ""), "base64");
    // Hantar gambar kepada browser
    return new Response(bytes, {
      headers: {
        "Content-Type": rows[0].mime_type, // Jenis gambar
        "Content-Length": String(bytes.length), // Saiz fail
        "Cache-Control": "private, max-age=31536000, immutable", // Simpan dalam cache telefon (gambar tak pernah berubah)
        "X-Content-Type-Options": "nosniff", // Keselamatan: browser ikut Content-Type sahaja
      },
    });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
