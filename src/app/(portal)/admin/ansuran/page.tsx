// =====================================================================
// ADMIN: KADAR ANSURAN (/admin/ansuran)
// Tetapkan kadar caj (%) bagi setiap bank & tempoh. Default semua 0%.
//  - TOTAL   : kadar dikenakan sekali (cth 5% untuk 12 bulan)
//  - MONTHLY : kadar setiap bulan (cth 1.5% sebulan × 6 bulan = 9%)
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState, type FormEvent } from "react";
// Import ikon
import { Plus, Save } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, Chip, Input, Label, Loading, PageHeader, Select } from "@/components/ui";
// Import fungsi API
import { apiFetch, useApi } from "@/lib/api-client";
// Import jenis data
import type { InstallmentPlan, InstallmentProvider, InstallmentType, RateType } from "@/lib/types";

// Komponen halaman
export default function AdminInstallmentPage() {
  // Ambil semua penyedia & plan
  const { data, error, loading, reload } = useApi<{ providers: InstallmentProvider[] }>("/api/admin/installments");
  // Tab jenis
  const [type, setType] = useState<InstallmentType>("EPP");
  // Mesej
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Papar borang tambah
  const [showAdd, setShowAdd] = useState(false);

  // Penyedia ikut tab
  const providers = (data?.providers ?? []).filter((p) => p.type === type);

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader
        title="Kadar Ansuran"
        subtitle="Kadar ini digunakan oleh kalkulator staff"
        action={
          <Button variant="secondary" onClick={() => setShowAdd((v) => !v)}>
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        }
      />

      {/* Penerangan jenis kadar */}
      <Card className="text-sm text-stone-600 dark:text-stone-300">
        <p>
          <b>Sekali (TOTAL)</b>: % dikenakan sekali atas harga. <b>Sebulan (MONTHLY)</b>: % × bilangan bulan. Letak <b>0</b> jika tiada caj.
        </p>
      </Card>

      {/* Mesej */}
      <Alert type="error">{error}</Alert>
      {message && <Alert type={message.type}>{message.text}</Alert>}

      {/* Borang tambah bank / tempoh */}
      {showAdd && (
        <AddPlanForm
          onDone={async (text) => {
            // Papar mesej berjaya
            setMessage({ type: "success", text });
            // Tutup borang
            setShowAdd(false);
            // Muat semula senarai
            await reload();
          }}
          onError={(text) => setMessage({ type: "error", text })} // Papar ralat
        />
      )}

      {/* Tab EPP / BNPL */}
      <div className="flex gap-2">
        <Chip active={type === "EPP"} onClick={() => setType("EPP")}>
          EPP (Kad Kredit)
        </Chip>
        <Chip active={type === "BNPL"} onClick={() => setType("BNPL")}>
          BNPL
        </Chip>
      </div>

      {/* Senarai penyedia */}
      {loading && !data ? (
        <Loading />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {providers.map((provider) => (
            <Card key={provider.id}>
              {/* Nama penyedia */}
              <h2 className="mb-2 font-semibold">{provider.name}</h2>
              {/* Senarai tempoh */}
              <div className="space-y-2">
                {provider.plans.map((plan) => (
                  <PlanRow
                    key={plan.id} // Kunci unik
                    plan={plan} // Data plan
                    onSaved={(text) => setMessage({ type: "success", text: `${provider.name} — ${text}` })} // Mesej berjaya
                    onError={(text) => setMessage({ type: "error", text })} // Mesej ralat
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Satu baris tempoh yang boleh diedit
function PlanRow({ plan, onSaved, onError }: { plan: InstallmentPlan; onSaved: (text: string) => void; onError: (text: string) => void }) {
  // Nilai kadar (teks)
  const [rate, setRate] = useState(String(plan.rate));
  // Jenis kadar
  const [rateType, setRateType] = useState<RateType>(plan.rateType);
  // Aktif atau tidak
  const [isActive, setIsActive] = useState(plan.isActive);
  // Status sedang simpan
  const [saving, setSaving] = useState(false);
  // Nilai terakhir yang berjaya disimpan (untuk kesan perubahan)
  const [saved, setSaved] = useState({ rate: plan.rate, rateType: plan.rateType, isActive: plan.isActive });
  // Adakah ada perubahan belum disimpan?
  const dirty = Number(rate) !== saved.rate || rateType !== saved.rateType || isActive !== saved.isActive;

  // Simpan perubahan
  async function save() {
    // Mula simpan
    setSaving(true);
    // Cuba simpan
    try {
      // Panggil API
      await apiFetch(`/api/admin/installments/${plan.id}`, { method: "PATCH", body: { rate, rateType, isActive } });
      // Simpan nilai terkini supaya butang simpan kembali kelabu
      setSaved({ rate: Number(rate), rateType, isActive });
      // Beritahu induk
      onSaved(`${plan.months} bulan disimpan`);
    } catch (err) {
      // Beritahu ralat
      onError(err instanceof Error ? err.message : "Gagal simpan");
    } finally {
      // Tamat simpan
      setSaving(false);
    }
  }

  // Paparan baris
  return (
    <div className={`grid grid-cols-[3.5rem_1fr_1.2fr_auto] items-center gap-2 ${isActive ? "" : "opacity-50"}`}>
      {/* Tempoh + suis aktif */}
      <label className="flex flex-col items-start gap-0.5 text-sm font-semibold">
        {plan.months} bln
        <span className="flex items-center gap-1 text-[10px] font-normal text-stone-500">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-gold-500" />
          Aktif
        </span>
      </label>
      {/* Input kadar */}
      <div className="relative">
        <Input type="number" inputMode="decimal" step="0.01" min="0" max="100" value={rate} onChange={(e) => setRate(e.target.value)} className="pr-7" aria-label="Kadar" />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-stone-400">%</span>
      </div>
      {/* Pilih jenis kadar */}
      <Select value={rateType} onChange={(e) => setRateType(e.target.value as RateType)} aria-label="Jenis kadar" className="px-2 text-sm">
        <option value="TOTAL">Sekali</option>
        <option value="MONTHLY">Sebulan</option>
      </Select>
      {/* Butang simpan (aktif hanya jika ada perubahan) */}
      <Button variant={dirty ? "primary" : "ghost"} disabled={!dirty} loading={saving} onClick={save} className="px-3" aria-label="Simpan">
        <Save className="h-4 w-4" />
      </Button>
    </div>
  );
}

// Borang tambah bank / BNPL / tempoh baharu
function AddPlanForm({ onDone, onError }: { onDone: (text: string) => void; onError: (text: string) => void }) {
  // Data borang
  const [form, setForm] = useState({ providerName: "", type: "EPP" as InstallmentType, months: "", rate: "0", rateType: "TOTAL" as RateType });
  // Status simpan
  const [saving, setSaving] = useState(false);

  // Hantar borang
  async function handleSubmit(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Mula simpan
    setSaving(true);
    // Cuba simpan
    try {
      // Panggil API
      const res = await apiFetch<{ message: string }>("/api/admin/installments", { method: "POST", body: form });
      // Beritahu induk
      onDone(res.message);
    } catch (err) {
      // Beritahu ralat
      onError(err instanceof Error ? err.message : "Gagal simpan");
    } finally {
      // Tamat simpan
      setSaving(false);
    }
  }

  // Paparan borang
  return (
    <Card>
      {/* Tajuk */}
      <h2 className="mb-1 font-semibold">Tambah Bank / Tempoh</h2>
      {/* Penerangan */}
      <p className="mb-3 text-xs text-stone-500">Taip nama bank sedia ada untuk tambah tempoh baharu, atau nama baharu untuk tambah bank.</p>
      {/* Borang */}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
        {/* Nama */}
        <div className="col-span-2">
          <Label htmlFor="pname">Nama Bank / BNPL</Label>
          <Input id="pname" required value={form.providerName} onChange={(e) => setForm({ ...form, providerName: e.target.value })} placeholder="cth: Maybank" />
        </div>
        {/* Jenis */}
        <div>
          <Label htmlFor="ptype">Jenis</Label>
          <Select id="ptype" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as InstallmentType })}>
            <option value="EPP">EPP</option>
            <option value="BNPL">BNPL</option>
          </Select>
        </div>
        {/* Bulan */}
        <div>
          <Label htmlFor="pmonths">Tempoh (bulan)</Label>
          <Input id="pmonths" type="number" inputMode="numeric" min="1" max="120" required value={form.months} onChange={(e) => setForm({ ...form, months: e.target.value })} />
        </div>
        {/* Kadar */}
        <div>
          <Label htmlFor="prate">Kadar (%)</Label>
          <Input id="prate" type="number" inputMode="decimal" step="0.01" min="0" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} />
        </div>
        {/* Jenis kadar */}
        <div>
          <Label htmlFor="prtype">Jenis Kadar</Label>
          <Select id="prtype" value={form.rateType} onChange={(e) => setForm({ ...form, rateType: e.target.value as RateType })}>
            <option value="TOTAL">Sekali</option>
            <option value="MONTHLY">Sebulan</option>
          </Select>
        </div>
        {/* Butang simpan */}
        <Button type="submit" loading={saving} className="col-span-2">
          Simpan
        </Button>
      </form>
      {/* Nota */}
      <p className="mt-2 text-xs text-stone-400">
        <Badge color="gray">Tip</Badge> Untuk sorok bank/tempoh, nyahtanda &quot;Aktif&quot; dan tekan simpan.
      </p>
    </Card>
  );
}
