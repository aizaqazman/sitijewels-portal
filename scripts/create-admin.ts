// =====================================================================
// SKRIP CIPTA AKAUN ADMIN PERTAMA
// Cara guna:  npm run create-admin -- "Nama Admin" admin@sitijewels.com KataLaluan123
// =====================================================================

// Muatkan pemboleh ubah dari fail .env.local (DATABASE_URL)
import { config } from "dotenv";
// Import sambungan Neon
import { neon, neonConfig } from "@neondatabase/serverless";
// Import bcrypt untuk hash kata laluan
import bcrypt from "bcryptjs";

// Baca .env.local dahulu, kemudian .env sebagai sandaran
config({ path: ".env.local" });
// Baca .env (tidak menindih nilai yang sudah ada)
config();
// PILIHAN (development tempatan sahaja): guna proxy HTTP Neon tempatan
if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT;

// Fungsi utama skrip
async function main() {
  // Ambil argumen dari command line: nama, emel, kata laluan
  const [name, emailRaw, password] = process.argv.slice(2);
  // Jika argumen tak lengkap, papar cara guna & berhenti
  if (!name || !emailRaw || !password) {
    // Papar contoh penggunaan
    console.log('Cara guna: npm run create-admin -- "Nama Admin" emel@contoh.com KataLaluan123');
    // Keluar dengan kod ralat
    process.exit(1);
  }
  // Semak panjang kata laluan
  if (password.length < 8) {
    // Papar mesej ralat
    console.error("Kata laluan mesti sekurang-kurangnya 8 aksara");
    // Keluar dengan kod ralat
    process.exit(1);
  }
  // Semak DATABASE_URL wujud
  if (!process.env.DATABASE_URL) {
    // Papar mesej ralat
    console.error("DATABASE_URL tiada dalam .env.local");
    // Keluar dengan kod ralat
    process.exit(1);
  }
  // Tukar emel kepada huruf kecil
  const email = emailRaw.trim().toLowerCase();
  // Sambung ke database
  const sql = neon(process.env.DATABASE_URL);
  // Hash kata laluan
  const hash = await bcrypt.hash(password, 10);
  // Masukkan admin baharu, atau naikkan akaun sedia ada menjadi admin
  await sql`
    INSERT INTO users (name, email, password_hash, role, status, outlet)
    VALUES (${name}, ${email}, ${hash}, 'ADMIN', 'APPROVED', 'HQ / Pejabat')
    ON CONFLICT (email) DO UPDATE
      SET name = EXCLUDED.name,
          password_hash = EXCLUDED.password_hash,
          role = 'ADMIN',
          status = 'APPROVED',
          updated_at = now()
  `;
  // Papar mesej berjaya
  console.log(`✅ Admin ${email} sedia. Sila log masuk di portal.`);
}

// Jalankan fungsi utama & tangkap sebarang ralat
main().catch((error) => {
  // Papar ralat
  console.error("❌ Gagal cipta admin:", error);
  // Keluar dengan kod ralat
  process.exit(1);
});
