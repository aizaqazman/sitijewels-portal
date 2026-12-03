// =====================================================================
// HALAMAN KALKULATOR ANSURAN (/kalkulator)
// Langkah: pilih jenis (EPP / BNPL) → pilih bank → pilih tempoh → masuk harga
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useMemo, useState } from "react";
// Import ikon
import { Check, Copy } from "lucide-react";
// Import komponen UI
import { Alert, Button, Card, Chip, Input, Label, Loading, PageHeader, Select, cn } from "@/components/ui";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import formula ansuran
import { calculateInstallment } from "@/lib/installment";
// Import format wang
import { formatRM } from "@/lib/format";
// Import jenis data
import type { InstallmentProvider, InstallmentType } from "@/lib/types";

// Komponen halaman
export default function CalculatorPage() {
  // Ambil senarai bank & BNPL dari backend
  const { data, error, loading } = useApi<{ providers: InstallmentProvider[] }>("/api/installments");
  // Jenis dipilih: EPP atau BNPL
  const [type, setType] = useState<InstallmentType>("EPP");
  // ID penyedia dipilih
  const [providerId, setProviderId] = useState<number | null>(null);
  // Bilangan bulan dipilih
  const [months, setMonths] = useState<number | null>(null);
  // Harga barang (teks dari input)
  const [priceText, setPriceText] = useState("");
  // Status "sudah disalin"
  const [copied, setCopied] = useState(false);

  // Senarai penyedia ikut jenis dipilih
  const providers = useMemo(() => (data?.providers ?? []).filter((p) => p.type === type), [data, type]);
  // Penyedia yang sedang dipilih
  const provider = providers.find((p) => p.id === providerId) ?? null;
  // Plan (tempoh) yang sedang dipilih
  const plan = provider?.plans.find((p) => p.months === months) ?? null;
  // Harga dalam nombor (buang koma)
  const price = Number(priceText.replace(/,/g, ""));

  // Bila jenis bertukar, pilih penyedia pertama secara automatik
  useEffect(() => {
    // Pilih penyedia pertama (atau kosong)
    setProviderId(providers[0]?.id ?? null);
  }, [providers]);

  // Bila penyedia bertukar, pilih tempoh terpanjang (biasanya ditanya pelanggan)
  useEffect(() => {
    // Ambil tempoh terakhir dalam senarai (disusun menaik)
    setMonths(provider?.plans.at(-1)?.months ?? null);
  }, [provider]);

  // Kira hasil bagi plan dipilih
  const result = plan && price > 0 ? calculateInstallment({ price, months: plan.months, rate: plan.rate, rateType: plan.rateType }) : null;

  // Salin ringkasan untuk dihantar kepada pelanggan (contoh WhatsApp)
  async function copySummary() {
    // Pastikan ada hasil
    if (!result || !provider || !plan) return;
    // Bina teks ringkasan
    const text = [
      `*SITI JEWELS — Pelan Ansuran*`, // Tajuk
      `Harga: ${formatRM(price)}`, // Harga
      `Plan: ${provider.name} (${provider.type}) ${plan.months} bulan`, // Plan
      plan.rate > 0 ? `Caj: ${formatRM(result.charge)}` : `Caj: 0%`, // Caj
      `Bayaran sebulan: *${formatRM(result.monthly)}*`, // Bayaran bulanan
      `Jumlah keseluruhan: ${formatRM(result.total)}`, // Jumlah
    ].join("\n"); // Sambung dengan baris baharu
    // Cuba salin ke clipboard
    try {
      // Salin
      await navigator.clipboard.writeText(text);
      // Tunjuk tanda berjaya
      setCopied(true);
      // Hilangkan tanda selepas 2 saat
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika browser tidak benarkan
    }
  }

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader title="Kalkulator Ansuran" subtitle="Kira bayaran bulanan EPP kad kredit & BNPL" />

      {/* Ralat */}
      <Alert type="error">{error}</Alert>

      {/* Loading */}
      {loading ? (
        <Loading />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* ===== BORANG PILIHAN ===== */}
          <Card className="space-y-4">
            {/* Langkah 1: jenis plan */}
            <div>
              <Label>1. Jenis Plan</Label>
              {/* Dua butang besar EPP / BNPL */}
              <div className="grid grid-cols-2 gap-2">
                {(["EPP", "BNPL"] as const).map((t) => (
                  <button
                    key={t} // Kunci unik
                    type="button" // Bukan submit
                    onClick={() => setType(t)} // Pilih jenis
                    className={cn(
                      "rounded-xl border-2 p-3 text-left transition", // Gaya asas
                      type === t ? "border-gold-500 bg-gold-50 dark:bg-gold-900/20" : "border-stone-200 dark:border-neutral-700", // Gaya dipilih
                    )}
                  >
                    {/* Nama jenis */}
                    <p className="font-bold">{t === "EPP" ? "EPP" : "BNPL"}</p>
                    {/* Penerangan */}
                    <p className="text-xs text-stone-500">{t === "EPP" ? "Kad kredit bank" : "Grab / SPayLater"}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Langkah 2: pilih bank / BNPL */}
            <div>
              <Label htmlFor="provider">2. {type === "EPP" ? "Bank" : "Penyedia BNPL"}</Label>
              <Select id="provider" value={providerId ?? ""} onChange={(e) => setProviderId(Number(e.target.value))}>
                {/* Senarai penyedia */}
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>

            {/* Langkah 3: pilih tempoh */}
            <div>
              <Label>3. Tempoh</Label>
              <div className="flex flex-wrap gap-2">
                {/* Satu chip bagi setiap tempoh */}
                {provider?.plans.map((pl) => (
                  <Chip key={pl.id} active={months === pl.months} onClick={() => setMonths(pl.months)}>
                    {pl.months} bulan
                  </Chip>
                ))}
              </div>
            </div>

            {/* Langkah 4: masukkan harga */}
            <div>
              <Label htmlFor="price">4. Harga Barang (RM)</Label>
              <Input
                id="price" // ID
                type="text" // Teks supaya boleh taip koma
                inputMode="decimal" // Papar papan kekunci nombor di telefon
                placeholder="cth: 5000" // Contoh
                value={priceText} // Nilai
                onChange={(e) => setPriceText(e.target.value.replace(/[^0-9.,]/g, ""))} // Hanya nombor, titik & koma
                className="text-lg font-semibold" // Teks besar
              />
            </div>
          </Card>

          {/* ===== HASIL PENGIRAAN ===== */}
          <div className="space-y-4">
            {/* Kad hasil utama */}
            <Card className="border-gold-300 bg-gradient-to-br from-gold-500 to-gold-700 text-white dark:border-gold-700">
              {/* Label */}
              <p className="text-sm text-white/80">Bayaran Sebulan</p>
              {/* Jumlah besar */}
              <p className="mt-1 text-4xl font-bold tracking-tight">{result ? formatRM(result.monthly) : "RM 0.00"}</p>
              {/* Butiran plan */}
              <p className="mt-1 text-sm text-white/80">{provider && plan ? `${provider.name} · ${plan.months} bulan` : "Pilih plan & masukkan harga"}</p>

              {/* Pecahan jumlah */}
              {result && plan && (
                <div className="mt-4 space-y-1.5 border-t border-white/20 pt-3 text-sm">
                  {/* Harga asal */}
                  <Row label="Harga barang" value={formatRM(price)} />
                  {/* Kadar caj */}
                  <Row label={`Kadar caj${plan.rateType === "MONTHLY" ? ` (${plan.rate}% sebulan)` : ""}`} value={`${result.effectiveRate}%`} />
                  {/* Jumlah caj */}
                  <Row label="Jumlah caj" value={formatRM(result.charge)} />
                  {/* Jumlah keseluruhan */}
                  <Row label="Jumlah keseluruhan" value={formatRM(result.total)} bold />
                </div>
              )}

              {/* Butang salin */}
              {result && (
                <Button variant="secondary" onClick={copySummary} className="mt-4 w-full border-0 bg-white/15 text-white hover:bg-white/25 dark:bg-white/15 dark:text-white">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Disalin!" : "Salin untuk WhatsApp pelanggan"}
                </Button>
              )}
            </Card>

            {/* Perbandingan semua tempoh bagi penyedia dipilih */}
            {provider && price > 0 && (
              <Card>
                {/* Tajuk */}
                <h2 className="mb-2 font-semibold">Bandingkan Tempoh — {provider.name}</h2>
                {/* Senarai tempoh */}
                <ul className="divide-y divide-stone-100 dark:divide-neutral-800">
                  {provider.plans.map((pl) => {
                    // Kira hasil bagi tempoh ini
                    const r = calculateInstallment({ price, months: pl.months, rate: pl.rate, rateType: pl.rateType });
                    // Pulangkan satu baris (tekan untuk pilih)
                    return (
                      <li key={pl.id}>
                        <button
                          type="button" // Bukan submit
                          onClick={() => setMonths(pl.months)} // Pilih tempoh ini
                          className={cn("flex w-full items-center justify-between py-2.5 text-left text-sm", months === pl.months && "font-bold text-gold-600 dark:text-gold-400")}
                        >
                          {/* Tempoh & kadar */}
                          <span>
                            {pl.months} bulan <span className="text-xs font-normal text-stone-400">({r.effectiveRate}%)</span>
                          </span>
                          {/* Bayaran bulanan */}
                          <span>{formatRM(r.monthly)} / bln</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            )}

            {/* Nota penafian */}
            <p className="text-xs text-stone-400">*Anggaran sahaja. Kadar sebenar tertakluk kepada terma bank / penyedia BNPL.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Komponen baris label + nilai dalam kad hasil
function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  // Pulangkan satu baris
  return (
    <div className={cn("flex justify-between", bold && "font-bold")}>
      {/* Label kiri */}
      <span className={bold ? "" : "text-white/80"}>{label}</span>
      {/* Nilai kanan */}
      <span>{value}</span>
    </div>
  );
}
