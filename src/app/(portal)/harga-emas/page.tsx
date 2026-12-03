// =====================================================================
// HALAMAN HARGA EMAS HARI INI (/harga-emas)
// Papar harga terkini, kira anggaran ikut berat, & sejarah 7 hari.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useMemo, useState } from "react";
// Import ikon
import { RefreshCw } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, Chip, Input, Label, Loading, PageHeader } from "@/components/ui";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, formatDateTime, formatRM } from "@/lib/format";
// Import fungsi bundar
import { round2 } from "@/lib/installment";
// Import jenis data
import type { GoldPriceResponse } from "@/lib/types";

// Komponen halaman
export default function GoldPricePage() {
  // Ambil harga 7 hari terakhir
  const { data, error, loading, reload } = useApi<GoldPriceResponse>("/api/gold-prices?days=7");
  // Berat emas (gram) untuk kalkulator anggaran
  const [weight, setWeight] = useState("");
  // Ketulenan dipilih untuk kalkulator
  const [purity, setPurity] = useState<string | null>(null);

  // Ketulenan aktif: pilihan pengguna atau yang pertama
  const activePurity = purity ?? data?.latest[0]?.purity ?? null;
  // Harga bagi ketulenan aktif
  const activePrice = data?.latest.find((p) => p.purity === activePurity) ?? null;
  // Berat dalam nombor
  const grams = Number(weight);

  // Kumpulkan sejarah ikut tarikh (untuk jadual)
  const historyByDate = useMemo(() => {
    // Peta: tarikh → senarai harga
    const map = new Map<string, NonNullable<typeof data>["history"]>();
    // Ulang setiap harga
    for (const item of data?.history ?? []) {
      // Tambah ke tarikh berkaitan
      map.set(item.priceDate, [...(map.get(item.priceDate) ?? []), item]);
    }
    // Tukar kepada array
    return Array.from(map.entries());
  }, [data]);

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk halaman + butang muat semula */}
      <PageHeader
        title="Harga Emas Hari Ini"
        subtitle={data?.latestDate ? `Kemas kini: ${formatDate(data.latestDate)}` : undefined}
        action={
          <Button variant="secondary" onClick={() => reload()} aria-label="Muat semula" className="px-3">
            <RefreshCw className="h-4 w-4" />
          </Button>
        }
      />

      {/* Ralat */}
      <Alert type="error">{error}</Alert>

      {/* Loading / tiada data / kandungan */}
      {loading && !data ? (
        <Loading />
      ) : !data || data.latest.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-500">Harga belum dikemas kini oleh admin.</p>
        </Card>
      ) : (
        <>
          {/* Amaran jika harga bukan hari ini */}
          {data.latestDate !== data.today && <Alert type="error">Harga untuk hari ini belum dikemas kini. Harga di bawah ialah harga terakhir ({formatDate(data.latestDate)}).</Alert>}

          {/* Kad harga setiap ketulenan */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.latest.map((p) => (
              <Card key={p.purity} className="border-gold-200 dark:border-gold-900/60">
                {/* Ketulenan */}
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-serif text-2xl font-bold text-gold-600 dark:text-gold-400">{p.purity}</span>
                  <Badge color="gold">/ gram</Badge>
                </div>
                {/* Harga jual & beli */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Jual */}
                  <div>
                    <p className="text-xs text-stone-500">Harga Jual</p>
                    <p className="text-lg font-bold">{formatRM(p.sellPrice)}</p>
                  </div>
                  {/* Beli semula */}
                  <div>
                    <p className="text-xs text-stone-500">Harga Beli</p>
                    <p className="text-lg font-bold">{formatRM(p.buyPrice)}</p>
                  </div>
                </div>
                {/* Masa kemas kini */}
                <p className="mt-2 text-[11px] text-stone-400">Dikemas kini {formatDateTime(p.updatedAt)}</p>
              </Card>
            ))}
          </div>

          {/* Kalkulator anggaran ikut berat */}
          <Card>
            {/* Tajuk */}
            <h2 className="mb-3 font-semibold">Kira Anggaran Ikut Berat</h2>
            {/* Pilih ketulenan */}
            <div className="mb-3 flex flex-wrap gap-2">
              {data.latest.map((p) => (
                <Chip key={p.purity} active={activePurity === p.purity} onClick={() => setPurity(p.purity)}>
                  {p.purity}
                </Chip>
              ))}
            </div>
            {/* Input berat */}
            <Label htmlFor="weight">Berat (gram)</Label>
            <Input id="weight" type="number" inputMode="decimal" step="0.01" min="0" placeholder="cth: 5.25" value={weight} onChange={(e) => setWeight(e.target.value)} />
            {/* Hasil anggaran */}
            {activePrice && grams > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-gold-50 p-3 dark:bg-gold-900/20">
                {/* Anggaran harga jual */}
                <div>
                  <p className="text-xs text-stone-500">Anggaran Jual</p>
                  <p className="text-lg font-bold">{formatRM(round2(grams * activePrice.sellPrice))}</p>
                </div>
                {/* Anggaran harga beli */}
                <div>
                  <p className="text-xs text-stone-500">Anggaran Beli</p>
                  <p className="text-lg font-bold">{activePrice.buyPrice ? formatRM(round2(grams * activePrice.buyPrice)) : "—"}</p>
                </div>
              </div>
            )}
            {/* Nota */}
            <p className="mt-2 text-xs text-stone-400">*Anggaran sahaja, belum termasuk upah / caj lain.</p>
          </Card>

          {/* Sejarah harga */}
          {historyByDate.length > 1 && (
            <Card>
              {/* Tajuk */}
              <h2 className="mb-3 font-semibold">Sejarah Harga (Jual / gram)</h2>
              {/* Jadual boleh scroll ke tepi di telefon */}
              <div className="-mx-4 overflow-x-auto px-4">
                <table className="w-full min-w-[320px] text-sm">
                  {/* Kepala jadual */}
                  <thead>
                    <tr className="border-b border-stone-200 text-left text-xs text-stone-500 dark:border-neutral-800">
                      <th className="py-2 pr-3">Tarikh</th>
                      {/* Lajur bagi setiap ketulenan terkini */}
                      {data.latest.map((p) => (
                        <th key={p.purity} className="py-2 pr-3 text-right">
                          {p.purity}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {/* Isi jadual */}
                  <tbody>
                    {historyByDate.map(([date, items]) => (
                      <tr key={date} className="border-b border-stone-100 last:border-0 dark:border-neutral-800">
                        {/* Tarikh */}
                        <td className="py-2 pr-3 whitespace-nowrap">{formatDate(date)}</td>
                        {/* Harga setiap ketulenan */}
                        {data.latest.map((p) => (
                          <td key={p.purity} className="py-2 pr-3 text-right font-medium whitespace-nowrap">
                            {formatRM(items.find((i) => i.purity === p.purity)?.sellPrice ?? null)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
