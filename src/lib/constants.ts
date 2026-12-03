// Nama jenama yang dipaparkan di seluruh portal
export const APP_NAME = "SITI JEWELS";

// Senarai outlet / cawangan untuk pilihan semasa daftar & kemas kini profil
export const OUTLETS = [
  "HQ / Pejabat", // Staff pejabat utama
  "Wangsa Maju", // Outlet Wangsa Maju
  "Shah Alam", // Outlet Shah Alam
  "Cheras", // Outlet Cheras
  "Bangi", // Outlet Bangi
  "Meru Ipoh", // Outlet Meru Ipoh
  "Gelang Patah", // Outlet Gelang Patah
] as const; // "as const" supaya senarai ini tidak boleh diubah

// Ketulenan emas default yang muncul dalam borang admin harga emas
export const DEFAULT_PURITIES = ["999", "916", "750"] as const;

// Pengguna dianggap "online" jika aktif dalam tempoh minit ini
export const ONLINE_WINDOW_MINUTES = 5;

// Selang masa (ms) portal hantar isyarat "saya masih aktif" ke server
export const HEARTBEAT_INTERVAL_MS = 2 * 60 * 1000;

// Nama cookie untuk simpan sesi login
export const SESSION_COOKIE = "sj_session";

// Tempoh sesi login sah (7 hari, dalam saat)
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// Had cubaan login gagal sebelum disekat sementara
export const MAX_FAILED_LOGINS = 5;

// Tempoh sekatan (minit) selepas terlalu banyak cubaan gagal
export const LOGIN_LOCK_MINUTES = 15;
