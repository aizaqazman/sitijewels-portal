// =====================================================================
// HOMEPAGE PORTAL (/dashboard) — ringkasan harga emas, promo terkini & pintasan
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import jenis ReactNode
import type { ReactNode } from "react";
// Import Link
import Link from "next/link";
// Import ikon
import { ArrowRight, Calculator, Coins, Megaphone, Pin, UserCircle, Users } from "lucide-react";
// Import komponen UI
import { Badge, Card, Loading } from "@/components/ui";
// Import context pengguna
import { useUser } from "@/components/UserContext";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, formatRM } from "@/lib/format";
// Import jenis data
import type { AdminUserRow, GoldPriceResponse, Promo } from "@/lib/types";

// Fungsi bantu: ucapan ikut waktu (waktu Malaysia)
function greeting(): string {
  // Jam semasa di Malaysia
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kuala_Lumpur", hour: "numeric", hour12: false }).format(new Date()));
  // Pagi: sebelum 12 tengah hari
  if (hour < 12) return "Selamat pagi";
  // Tengah hari: 12–2 petang
  if (hour < 14) return "Selamat tengah hari";
  // Petang: 2–7 petang
  if (hour < 19) return "Selamat petang";
  // Malam
  return "Selamat malam";
}

// Komponen halaman dashboard
export default function DashboardPage() {
  // Pengguna semasa
  const { user } = useUser();
  // Ambil harga emas (1 hari cukup untuk ringkasan)
  const gold = useApi<GoldPriceResponse>("/api/gold-prices?days=1");
  // Ambil promo aktif
  const promos = useApi<{ promos: Promo[] }>("/api/promos");
  // Admin sahaja: ambil ringkasan pengguna (null = tidak panggil untuk staff)
  const admin = useApi<{ users: AdminUserRow[]; summary: { pending: number; online: number; approved: number } }>(user.role === "ADMIN" ? "/api/admin/users" : null);

  // Paparan
  return (
    <div className="space-y-5">
      {/* Ucapan selamat datang */}
      <div>
        {/* Ucapan ikut waktu */}
        <p className="text-sm text-stone-500 dark:text-stone-400">{greeting()},</p>
        {/* Nama staff */}
        <h1 className="text-2xl font-bold tracking-tight">{user.name.split(" ")[0]} 👋</h1>
      </div>

      {/* Kad amaran admin: ada staff menunggu kelulusan */}
      {admin.data && admin.data.summary.pending > 0 && (
        <Link href="/admin/pengguna" className="flex items-center gap-3 rounded-2xl bg-orange-50 p-4 text-orange-900 dark:bg-orange-950/40 dark:text-orange-200">
          {/* Ikon */}
          <Users className="h-6 w-6 shrink-0" />
          {/* Teks */}
          <span className="flex-1 text-sm font-semibold">{admin.data.summary.pending} staff menunggu kelulusan anda</span>
          {/* Anak panah */}
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}

      {/* Kad harga emas hari ini */}
      <Card className="border-gold-200 bg-gradient-to-br from-gold-50 to-white dark:border-gold-900/60 dark:from-gold-900/20 dark:to-neutral-900">
        {/* Baris tajuk kad */}
        <div className="mb-3 flex items-center justify-between">
          {/* Tajuk */}
          <h2 className="flex items-center gap-2 font-semibold">
            <Coins className="h-5 w-5 text-gold-500" /> Harga Emas
          </h2>
          {/* Tarikh harga */}
          {gold.data?.latestDate && <Badge color={gold.data.latestDate === gold.data.today ? "green" : "orange"}>{formatDate(gold.data.latestDate)}</Badge>}
        </div>
        {/* Kandungan: loading / tiada data / senarai harga */}
        {gold.loading ? (
          <Loading />
        ) : !gold.data || gold.data.latest.length === 0 ? (
          <p className="text-sm text-stone-500">Harga belum dikemas kini oleh admin.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {/* Satu kotak bagi setiap ketulenan */}
            {gold.data.latest.map((p) => (
              <div key={p.purity} className="rounded-xl bg-white/80 p-3 dark:bg-neutral-800/60">
                {/* Ketulenan */}
                <p className="text-xs font-semibold text-gold-700 dark:text-gold-300">Emas {p.purity}</p>
                {/* Harga jual */}
                <p className="text-lg font-bold">{formatRM(p.sellPrice)}</p>
                {/* Unit */}
                <p className="text-[11px] text-stone-500">segram (jual)</p>
              </div>
            ))}
          </div>
        )}
        {/* Amaran jika harga bukan untuk hari ini */}
        {gold.data?.latestDate && gold.data.latestDate !== gold.data.today && <p className="mt-2 text-xs text-orange-600">Harga hari ini belum dikemas kini — ini harga terakhir.</p>}
        {/* Pautan ke halaman penuh */}
        <Link href="/harga-emas" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gold-600 dark:text-gold-400">
          Lihat penuh <ArrowRight className="h-4 w-4" />
        </Link>
      </Card>

      {/* Pintasan pantas */}
      <div className="grid grid-cols-2 gap-3">
        {/* Kalkulator */}
        <QuickLink href="/kalkulator" icon={<Calculator className="h-6 w-6" />} label="Kalkulator Ansuran" />
        {/* Promo */}
        <QuickLink href="/promosi" icon={<Megaphone className="h-6 w-6" />} label="Promo & Berita" />
        {/* Harga emas */}
        <QuickLink href="/harga-emas" icon={<Coins className="h-6 w-6" />} label="Harga Emas" />
        {/* Profil */}
        <QuickLink href="/profil" icon={<UserCircle className="h-6 w-6" />} label="Profil Saya" />
      </div>

      {/* Promo terkini */}
      <section>
        {/* Tajuk bahagian */}
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Promo & Berita Terkini</h2>
          <Link href="/promosi" className="text-sm font-semibold text-gold-600 dark:text-gold-400">
            Semua
          </Link>
        </div>
        {/* Kandungan */}
        {promos.loading ? (
          <Loading />
        ) : !promos.data || promos.data.promos.length === 0 ? (
          <p className="text-sm text-stone-500">Tiada promo aktif buat masa ini.</p>
        ) : (
          <div className="space-y-2">
            {/* Papar 3 promo pertama sahaja */}
            {promos.data.promos.slice(0, 3).map((p) => (
              <Link key={p.id} href="/promosi" className="block">
                <Card className="flex items-start gap-3 transition hover:border-gold-300">
                  {/* Gambar kecil (jika ada) */}
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  )}
                  {/* Teks promo */}
                  <div className="min-w-0 flex-1">
                    {/* Badge kategori & pin */}
                    <div className="mb-1 flex items-center gap-1.5">
                      <Badge color={p.category === "PROMO" ? "gold" : "blue"}>{p.category === "PROMO" ? "Promo" : "Berita"}</Badge>
                      {p.isPinned && <Pin className="h-3.5 w-3.5 text-gold-500" />}
                    </div>
                    {/* Tajuk */}
                    <p className="truncate font-semibold">{p.title}</p>
                    {/* Petikan isi */}
                    <p className="line-clamp-2 text-sm text-stone-500">{p.content}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// Komponen kotak pintasan
function QuickLink({ href, icon, label }: { href: string; icon: ReactNode; label: string }) {
  // Pulangkan pautan berbentuk kad
  return (
    <Link href={href} className="flex flex-col items-start gap-2 rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-gold-300 active:scale-[0.98] dark:border-neutral-800 dark:bg-neutral-900">
      {/* Ikon dalam bulatan emas */}
      <span className="rounded-xl bg-gold-100 p-2 text-gold-700 dark:bg-gold-900/40 dark:text-gold-300">{icon}</span>
      {/* Label */}
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}
