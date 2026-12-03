// =====================================================================
// ADMIN: KEMAS KINI HARGA EMAS (/admin/harga-emas)
// Admin masukkan harga jual/beli segram bagi setiap ketulenan, ikut tarikh.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useState, type FormEvent } from "react";
// Import ikon
import { Plus, Trash2 } from "lucide-react";
// Import komponen UI
import { Alert, Button, Card, Input, Label, Loading, PageHeader } from "@/components/ui";
// Import fungsi API
import { apiFetch, useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, formatRM, todayMY } from "@/lib/format";
// Import ketulenan default
import { DEFAULT_PURITIES } from "@/lib/constants";
// Import jenis data
import type { GoldPrice, GoldPriceResponse } from "@/lib/types";

// Bentuk satu baris borang
type Row = { purity: string; sellPrice: string; buyPrice: string };

// Tukar senarai harga kepada baris borang
function toRows(prices: GoldPrice[]): Row[] {
  // Jika tiada harga, guna ketulenan default dengan harga kosong
  if (prices.length === 0) return DEFAULT_PURITIES.map((p) => ({ purity: p, sellPrice: "", buyPrice: "" }));
  // Tukar setiap harga kepada teks
  return prices.map((p) => ({ purity: p.purity, sellPrice: String(p.sellPrice), buyPrice: p.buyPrice === null ? "" : String(p.buyPrice) }));
}

// Komponen halaman
export default function AdminGoldPage() {
  // Ambil harga 14 hari terakhir
  const { data, loading, reload } = useApi<GoldPriceResponse>("/api/gold-prices?days=14");
  // Tarikh borang (default hari ini)
  const [date, setDate] = useState(todayMY());
  // Baris-baris harga dalam borang
  const [rows, setRows] = useState<Row[]>([]);
  // Mesej
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Status sedang simpan
  const [saving, setSaving] = useState(false);

  // Bila data pertama kali sampai, isi borang dengan harga terkini (senang admin ubah sikit sahaja)
  useEffect(() => {
    // Hanya isi jika borang masih kosong
    if (data && rows.length === 0) setRows(toRows(data.latest));
  }, [data, rows.length]);

  // Kemas kini satu medan dalam satu baris
  function updateRow(index: number, field: keyof Row, value: string) {
    // Salin baris & tukar medan berkaitan
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  }

  // Muatkan harga tarikh lama ke dalam borang (untuk edit)
  function loadDate(d: string) {
    // Set tarikh
    setDate(d);
    // Isi baris dengan harga tarikh tersebut
    setRows(toRows((data?.history ?? []).filter((h) => h.priceDate === d)));
    // Skrol ke atas supaya admin nampak borang
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Simpan harga
  async function handleSave(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Kosongkan mesej
    setMessage(null);
    // Mula simpan
    setSaving(true);
    // Cuba simpan
    try {
      // Hantar ke backend
      const res = await apiFetch<{ message: string }>("/api/admin/gold-prices", { method: "POST", body: { date, items: rows } });
      // Mesej berjaya
      setMessage({ type: "success", text: res.message });
      // Muat semula sejarah
      await reload();
    } catch (err) {
      // Mesej ralat
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal simpan" });
    } finally {
      // Tamat simpan
      setSaving(false);
    }
  }

  // Senarai tarikh unik dalam sejarah
  const dates = Array.from(new Set((data?.history ?? []).map((h) => h.priceDate)));

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader title="Kemas Kini Harga Emas" subtitle="Harga segram yang staff akan nampak" />

      {/* Borang */}
      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          {/* Mesej */}
          {message && <Alert type={message.type}>{message.text}</Alert>}

          {/* Tarikh */}
          <div>
            <Label htmlFor="date">Tarikh</Label>
            <Input id="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          {/* Baris harga */}
          {loading && rows.length === 0 ? (
            <Loading />
          ) : (
            <div className="space-y-3">
              {/* Label lajur */}
              <div className="grid grid-cols-[1fr_1.3fr_1.3fr_auto] gap-2 text-xs font-medium text-stone-500">
                <span>Ketulenan</span>
                <span>Jual / g (RM)</span>
                <span>Beli / g (RM)</span>
                <span className="w-10" />
              </div>
              {/* Satu baris bagi setiap ketulenan */}
              {rows.map((row, i) => (
                <div key={i} className="grid grid-cols-[1fr_1.3fr_1.3fr_auto] items-center gap-2">
                  {/* Ketulenan */}
                  <Input value={row.purity} onChange={(e) => updateRow(i, "purity", e.target.value)} placeholder="916" aria-label="Ketulenan" />
                  {/* Harga jual */}
                  <Input type="number" inputMode="decimal" step="0.01" min="0" value={row.sellPrice} onChange={(e) => updateRow(i, "sellPrice", e.target.value)} placeholder="0.00" aria-label="Harga jual" />
                  {/* Harga beli */}
                  <Input type="number" inputMode="decimal" step="0.01" min="0" value={row.buyPrice} onChange={(e) => updateRow(i, "buyPrice", e.target.value)} placeholder="pilihan" aria-label="Harga beli" />
                  {/* Butang buang baris */}
                  <button type="button" onClick={() => setRows(rows.filter((_, idx) => idx !== i))} className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40" aria-label="Buang baris">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {/* Butang tambah baris */}
              <Button type="button" variant="ghost" onClick={() => setRows([...rows, { purity: "", sellPrice: "", buyPrice: "" }])}>
                <Plus className="h-4 w-4" /> Tambah ketulenan
              </Button>
            </div>
          )}

          {/* Butang simpan */}
          <Button type="submit" loading={saving} className="w-full">
            Simpan Harga {formatDate(date)}
          </Button>
        </form>
      </Card>

      {/* Sejarah harga */}
      <Card>
        {/* Tajuk */}
        <h2 className="mb-2 font-semibold">Sejarah (tekan untuk edit)</h2>
        {/* Senarai tarikh */}
        {dates.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada rekod harga.</p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-neutral-800">
            {dates.map((d) => (
              <li key={d}>
                <button type="button" onClick={() => loadDate(d)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-sm">
                  {/* Tarikh */}
                  <span className="font-medium">{formatDate(d)}</span>
                  {/* Ringkasan harga jual */}
                  <span className="truncate text-xs text-stone-500">
                    {(data?.history ?? [])
                      .filter((h) => h.priceDate === d) // Harga tarikh ini
                      .map((h) => `${h.purity}: ${formatRM(h.sellPrice)}`) // Format
                      .join(" · ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
