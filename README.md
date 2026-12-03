# SITI JEWELS — Portal Staff & Admin

Portal dalaman (mobile-first) untuk staff SITI JEWELS: harga emas hari ini, promo/berita marketing, kalkulator ansuran EPP & BNPL, profil — serta bahagian admin untuk urus pengguna, harga, promo dan kadar ansuran.

**Teknologi:** Next.js 16 + TypeScript (frontend) · Next.js API Routes / Node.js (backend) · Neon PostgreSQL · Tailwind CSS · Deploy ke Vercel.

---

## 1. Cara pasang (kali pertama)

### Langkah 1 — Database Neon
1. Buka [neon.tech](https://neon.tech) → cipta projek baharu (pilih region **Singapore**).
2. Pergi ke **SQL Editor**, salin semua isi `database/schema.sql`, tampal & tekan **Run**.
   - Ini akan cipta semua jadual + masukkan senarai 13 bank EPP & 2 BNPL (kadar default 0%).
3. Salin **Connection string** dari Dashboard Neon.

### Langkah 2 — Fail `.env.local`
Salin `.env.example` kepada `.env.local` dan isi:
```
DATABASE_URL="(connection string Neon)"
JWT_SECRET="(teks rawak sekurang-kurangnya 32 aksara)"
```
Jana `JWT_SECRET` dengan:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Langkah 3 — Pasang & cipta admin pertama
```bash
npm install
npm run create-admin -- "Nama Admin" admin@sitijewels.com KataLaluanKuat123
npm run dev
```
Buka http://localhost:3000 dan log masuk dengan akaun admin tadi.

### Langkah 4 — Deploy ke Vercel
1. Push projek ke GitHub → Import di Vercel.
2. Dalam **Settings → Environment Variables**, masukkan `DATABASE_URL` dan `JWT_SECRET` (sama seperti `.env.local`).
3. Deploy. (Jangan set `NEON_FETCH_ENDPOINT` di Vercel — itu untuk ujian tempatan sahaja.)

---

## 2. Aliran penggunaan

| Siapa | Apa berlaku |
|---|---|
| Staff baharu | Daftar di `/register` → status **Menunggu** → tak boleh login lagi |
| Admin | Buka **Urus Pengguna** → tekan **Lulus** → staff boleh login |
| Staff lupa kata laluan | Admin tekan **Reset** → dapat kata laluan sementara (cth `SJ-k7m2p9q4`) → beri kepada staff → staff tukar di **Profil** |
| Staff berhenti kerja | Admin tekan **Gantung** → staff terus terkeluar (walaupun masih login) |
| Setiap pagi | Admin buka **Upload Harga Emas** → pilih gambar jadual harga (boleh beberapa) → Upload. Staff terus nampak gambar terkini |

**Keselamatan terbina:** kata laluan di-hash (bcrypt) · sesi cookie httpOnly 7 hari · sekat 15 minit selepas 5 cubaan login gagal · semua cubaan login direkod (IP + peranti) · staff tak boleh buka API/halaman admin · admin tak boleh gantung/turunkan akaun sendiri.

---

## 3. Struktur folder

```
database/schema.sql            ← Skema database + senarai bank/BNPL
scripts/create-admin.ts        ← Skrip cipta admin pertama
src/proxy.ts                   ← Halang akses tanpa login & halang staff buka /admin
src/lib/                       ← BACKEND & fungsi kongsi
  db.ts                          sambungan Neon
  auth.ts / session.ts           login, hash kata laluan, sesi JWT
  queries.ts                     query harga emas / promo / ansuran
  installment.ts                 FORMULA kalkulator ansuran
  validate.ts / http.ts          semakan input & respons API
  format.ts / constants.ts       format RM & tarikh, senarai outlet
  api-client.ts                  cara frontend panggil backend
src/app/api/                   ← BACKEND: semua API (Node.js)
  auth/{register,login,logout,me}
  profile, profile/password
  gold-prices, promos, installments
  admin/{users,login-logs,gold-prices,promos,installments}
src/app/(auth)/                ← FRONTEND: /login, /register
src/app/(portal)/              ← FRONTEND: halaman selepas login
  dashboard, harga-emas, promosi, kalkulator, profil
  admin/{pengguna,log-masuk,harga-emas,promosi,ansuran}
src/components/                ← Sidebar (PortalShell), Logo, ThemeToggle, komponen UI
```

## 4. Harga emas (upload gambar)

- Admin upload 1–6 gambar (JPG / PNG / screenshot) bagi setiap kemas kini. Gambar besar dari kamera dikecilkan automatik di telefon admin sebelum dihantar (maks 2000px).
- Gambar disimpan terus dalam database Neon — tiada storan tambahan perlu disetkan.
- Staff nampak kemas kini terkini (tarikh hari ini atau sebelum) di **Harga Emas** & dashboard; tekan gambar untuk besarkan dan **Kongsi** ke WhatsApp.
- Kemas kini lebih lama dari 60 hari dipadam automatik (5 terkini sentiasa disimpan) — ubah di `GOLD_IMAGE_RETENTION_DAYS` dalam `src/lib/constants.ts`.
- **Jika database awak dicipta sebelum ciri ini**, jalankan `database/migrasi-01-gambar-harga-emas.sql` sekali di Neon SQL Editor.

## 5. Formula kalkulator ansuran

Fail: `src/lib/installment.ts`
- **Sekali (TOTAL):** caj = harga × kadar%
- **Sebulan (MONTHLY):** caj = harga × kadar% × bilangan bulan
- Bayaran sebulan = (harga + caj) ÷ bilangan bulan, dibundarkan ke sen terdekat

Contoh: RM 1,000, SPayLater 6 bulan, 1.5% sebulan → caj RM 90 → RM 181.67 / bulan.

## 6. Perkara biasa yang mungkin awak ubah

| Nak ubah | Fail |
|---|---|
| Senarai outlet | `src/lib/constants.ts` → `OUTLETS` |
| Logo gambar | Letak `public/logo.png`, kemudian `USE_IMAGE_LOGO = true` dalam `src/components/Logo.tsx` |
| Warna emas | `src/app/globals.css` → `--color-gold-*` |
| Menu sidebar | `src/components/PortalShell.tsx` → `MAIN_NAV` / `ADMIN_NAV` |
| Had cubaan login / tempoh sesi | `src/lib/constants.ts` |
