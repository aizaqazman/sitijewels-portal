// =====================================================================
// JENIS DATA (TYPES) YANG DIKONGSI ANTARA FRONTEND & BACKEND
// =====================================================================

// Peranan pengguna dalam sistem
export type Role = "STAFF" | "ADMIN";

// Status akaun pengguna
export type UserStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

// Maklumat pengguna yang selamat dihantar ke frontend (TIADA password)
export type PublicUser = {
  id: string; // ID unik pengguna
  name: string; // Nama penuh
  email: string; // Emel login
  phone: string | null; // No. telefon (boleh kosong)
  outlet: string | null; // Outlet bertugas (boleh kosong)
  role: Role; // STAFF / ADMIN
  status: UserStatus; // Status akaun
  createdAt: string; // Tarikh daftar (format ISO)
};

// Maklumat pengguna untuk paparan admin (tambah info login)
export type AdminUserRow = PublicUser & {
  lastLoginAt: string | null; // Masa login terakhir
  lastSeenAt: string | null; // Masa aktif terakhir
  isOnline: boolean; // TRUE jika aktif dalam beberapa minit terakhir
};

// Satu rekod log login
export type LoginLog = {
  id: number; // ID log
  email: string; // Emel yang digunakan
  name: string | null; // Nama pengguna (jika akaun wujud)
  success: boolean; // Berjaya / gagal
  reason: string | null; // Sebab gagal
  ip: string | null; // Alamat IP
  userAgent: string | null; // Maklumat peranti
  createdAt: string; // Masa cubaan
};

// Satu gambar jadual harga emas
export type GoldPriceImage = {
  id: string; // ID gambar (untuk URL /api/gold-prices/images/[id])
  width: number | null; // Lebar asal (piksel)
  height: number | null; // Tinggi asal (piksel)
  sizeBytes: number; // Saiz fail (bait)
};

// Satu kemas kini harga emas (boleh ada beberapa gambar)
export type GoldPricePost = {
  id: string; // ID kemas kini
  priceDate: string; // Tarikh harga (YYYY-MM-DD)
  note: string | null; // Catatan admin (pilihan)
  createdAt: string; // Masa upload (ISO)
  createdByName: string | null; // Nama admin yang upload
  images: GoldPriceImage[]; // Senarai gambar ikut susunan
};

// Respons API harga emas
export type GoldPriceResponse = {
  today: string; // Tarikh hari ini (waktu Malaysia)
  latest: GoldPricePost | null; // Kemas kini terkini (null jika belum ada)
  history: GoldPricePost[]; // Kemas kini sebelum ini (terkini dahulu)
};

// Kategori promo
export type PromoCategory = "PROMO" | "NEWS";

// Satu promo / berita marketing
export type Promo = {
  id: string; // ID unik
  title: string; // Tajuk
  content: string; // Isi kandungan
  imageUrl: string | null; // Pautan gambar
  category: PromoCategory; // PROMO / NEWS
  startDate: string | null; // Tarikh mula
  endDate: string | null; // Tarikh tamat
  isPinned: boolean; // Dipin di atas
  isPublished: boolean; // Diterbitkan atau draf
  createdAt: string; // Masa dicipta
};

// Jenis plan ansuran
export type InstallmentType = "EPP" | "BNPL";

// Cara kadar dikira
export type RateType = "TOTAL" | "MONTHLY";

// Satu tempoh ansuran
export type InstallmentPlan = {
  id: number; // ID plan
  months: number; // Bilangan bulan
  rate: number; // Kadar (%)
  rateType: RateType; // TOTAL / MONTHLY
  isActive: boolean; // Aktif / disorok
};

// Satu penyedia ansuran berserta senarai tempoh
export type InstallmentProvider = {
  id: number; // ID penyedia
  name: string; // Nama bank / BNPL
  type: InstallmentType; // EPP / BNPL
  isActive: boolean; // Aktif / disorok
  plans: InstallmentPlan[]; // Senarai tempoh
};
