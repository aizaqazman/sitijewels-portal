// =====================================================================
// API ADMIN: /api/admin/installments
//  - GET : semua bank/BNPL & tempoh (termasuk yang disorok)
//  - POST: tambah tempoh baharu (dan bank/BNPL baharu jika belum wujud)
//          Body: { providerName, type: "EPP"|"BNPL", months, rate, rateType }
// =====================================================================

// Import sambungan database
import { db } from "@/lib/db";
// Import semakan login
import { requireUser } from "@/lib/auth";
// Import fungsi respons API
import { fail, ok, readJson, serverError } from "@/lib/http";
// Import query ansuran
import { getInstallmentProviders } from "@/lib/queries";
// Import fungsi semakan input
import { cleanText, toPositiveNumber } from "@/lib/validate";

// Fungsi GET
export async function GET() {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Pulangkan semua penyedia termasuk yang tidak aktif
    return ok({ providers: await getInstallmentProviders({ includeInactive: true }) });
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}

// Fungsi POST
export async function POST(request: Request) {
  // Tangkap ralat
  try {
    // Hanya ADMIN dibenarkan
    const { error } = await requireUser("ADMIN");
    // Jika bukan admin, pulangkan ralat
    if (error) return error;
    // Baca data
    const body = await readJson(request);
    // Nama bank / BNPL
    const providerName = cleanText(body.providerName, 60);
    // Jenis plan
    const type = body.type === "BNPL" ? "BNPL" : "EPP";
    // Bilangan bulan
    const months = Math.floor(toPositiveNumber(body.months) ?? 0);
    // Kadar (%)
    const rate = toPositiveNumber(body.rate ?? 0);
    // Jenis kadar
    const rateType = body.rateType === "MONTHLY" ? "MONTHLY" : "TOTAL";

    // Nama wajib
    if (providerName.length < 2) return fail("Sila isi nama bank / BNPL");
    // Bulan mesti 1–120
    if (months < 1 || months > 120) return fail("Bilangan bulan mesti antara 1 hingga 120");
    // Kadar mesti sah
    if (rate === null || rate > 100) return fail("Kadar mesti antara 0 hingga 100");

    // Cipta penyedia jika belum wujud, atau ambil ID sedia ada
    const providers = (await db()`
      INSERT INTO installment_providers (name, type, sort_order)
      VALUES (${providerName}, ${type}, 99)
      ON CONFLICT (name) DO UPDATE SET is_active = TRUE
      RETURNING id
    `) as { id: number }[];
    // ID penyedia
    const providerId = providers[0].id;
    // Tambah tempoh; jika sudah wujud, kemas kini kadar & aktifkan semula
    await db()`
      INSERT INTO installment_plans (provider_id, months, rate, rate_type)
      VALUES (${providerId}, ${months}, ${rate}, ${rateType})
      ON CONFLICT (provider_id, months) DO UPDATE
        SET rate = EXCLUDED.rate, rate_type = EXCLUDED.rate_type, is_active = TRUE, updated_at = now()
    `;
    // Berjaya
    return ok({ message: `${providerName} ${months} bulan disimpan` }, 201);
  } catch (err) {
    // Ralat lain
    return serverError(err);
  }
}
