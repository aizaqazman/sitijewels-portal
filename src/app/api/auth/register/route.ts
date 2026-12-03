// =====================================================================
// API: POST /api/auth/register — staff daftar akaun sendiri
// Akaun baharu berstatus PENDING sehingga admin luluskan.
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import fungsi hash kata laluan
import { hashPassword } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import fungsi semakan input
import { cleanText, isValidEmail, isValidOutlet, isValidPhone, passwordProblem } from "@/lib/validate";

// Fungsi yang dijalankan bila frontend hantar POST ke laluan ini
export async function POST(request: Request) {
  // Tangkap sebarang ralat tidak dijangka
  try {
    // Baca data borang (JSON) daripada frontend
    const body = await readJson(request);
    // Ambil & bersihkan nama
    const name = cleanText(body.name, 100);
    // Ambil emel & tukar ke huruf kecil
    const email = cleanText(body.email, 150).toLowerCase();
    // Ambil no. telefon
    const phone = cleanText(body.phone, 20);
    // Ambil outlet
    const outlet = cleanText(body.outlet, 50);
    // Ambil kata laluan (tidak di-trim supaya ruang dikekalkan)
    const password = typeof body.password === "string" ? body.password : "";

    // Semak nama tidak kosong
    if (name.length < 2) return fail("Sila masukkan nama penuh");
    // Semak format emel
    if (!isValidEmail(email)) return fail("Format emel tidak sah");
    // Semak format telefon
    if (!isValidPhone(phone)) return fail("Format no. telefon tidak sah");
    // Semak outlet ada dalam senarai
    if (!isValidOutlet(outlet)) return fail("Sila pilih outlet");
    // Semak kekuatan kata laluan
    const pwError = passwordProblem(password);
    // Jika ada masalah, pulangkan mesej
    if (pwError) return fail(pwError);

    // Semak sama ada emel sudah didaftarkan
    const existing = await db()`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    // Jika sudah wujud, tolak pendaftaran
    if (existing.length > 0) return fail("Emel ini sudah didaftarkan", 409);

    // Hash kata laluan sebelum simpan
    const passwordHash = await hashPassword(password);
    // Simpan akaun baharu dengan status PENDING & peranan STAFF
    await db()`
      INSERT INTO users (name, email, phone, outlet, password_hash, role, status)
      VALUES (${name}, ${email}, ${phone || null}, ${outlet}, ${passwordHash}, 'STAFF', 'PENDING')
    `;
    // Pulangkan mesej berjaya (status 201 = dicipta)
    return ok({ message: "Pendaftaran berjaya! Sila tunggu kelulusan admin sebelum log masuk." }, 201);
  } catch (error) {
    // Ralat lain: log & pulangkan mesej umum
    return serverError(error);
  }
}
