// =====================================================================
// ADMIN: URUS PROMO / BERITA (/admin/promosi)
// Cipta, edit, sorok (draf), pin & padam promo.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState, type FormEvent } from "react";
// Import ikon
import { Pencil, Pin, Plus, Trash2, X } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, EmptyState, Input, Label, Loading, PageHeader, Select, Textarea } from "@/components/ui";
// Import fungsi API
import { apiFetch, useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, todayMY } from "@/lib/format";
// Import jenis data
import type { Promo, PromoCategory } from "@/lib/types";

// Bentuk data borang
type FormState = {
  title: string; // Tajuk
  content: string; // Isi
  imageUrl: string; // Pautan gambar
  category: PromoCategory; // Kategori
  startDate: string; // Tarikh mula
  endDate: string; // Tarikh tamat
  isPinned: boolean; // Pin
  isPublished: boolean; // Terbit
};

// Borang kosong (untuk promo baharu)
const EMPTY_FORM: FormState = { title: "", content: "", imageUrl: "", category: "PROMO", startDate: "", endDate: "", isPinned: false, isPublished: true };

// Semak status paparan promo kepada staff
function promoStatus(p: Promo): { label: string; color: "green" | "gray" | "orange" | "red" } {
  // Tarikh hari ini
  const today = todayMY();
  // Draf
  if (!p.isPublished) return { label: "Draf", color: "gray" };
  // Belum mula
  if (p.startDate && p.startDate > today) return { label: "Akan datang", color: "orange" };
  // Sudah tamat
  if (p.endDate && p.endDate < today) return { label: "Tamat", color: "red" };
  // Sedang aktif
  return { label: "Aktif", color: "green" };
}

// Komponen halaman
export default function AdminPromoPage() {
  // Ambil semua promo
  const { data, error, loading, reload } = useApi<{ promos: Promo[] }>("/api/admin/promos");
  // Borang dibuka atau tidak
  const [formOpen, setFormOpen] = useState(false);
  // ID promo sedang diedit (null = promo baharu)
  const [editingId, setEditingId] = useState<string | null>(null);
  // Data borang
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  // Mesej
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Status simpan
  const [saving, setSaving] = useState(false);

  // Buka borang promo baharu
  function openNew() {
    // Kosongkan borang
    setForm(EMPTY_FORM);
    // Bukan mod edit
    setEditingId(null);
    // Buka borang
    setFormOpen(true);
    // Kosongkan mesej
    setMessage(null);
  }

  // Buka borang edit promo sedia ada
  function openEdit(p: Promo) {
    // Isi borang dengan data promo
    setForm({
      title: p.title, // Tajuk
      content: p.content, // Isi
      imageUrl: p.imageUrl ?? "", // Gambar
      category: p.category, // Kategori
      startDate: p.startDate ?? "", // Tarikh mula
      endDate: p.endDate ?? "", // Tarikh tamat
      isPinned: p.isPinned, // Pin
      isPublished: p.isPublished, // Terbit
    });
    // Mod edit
    setEditingId(p.id);
    // Buka borang
    setFormOpen(true);
    // Kosongkan mesej
    setMessage(null);
    // Skrol ke atas
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Simpan promo (baharu atau edit)
  async function handleSave(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Mula simpan
    setSaving(true);
    // Kosongkan mesej
    setMessage(null);
    // Cuba simpan
    try {
      // Pilih API: PATCH jika edit, POST jika baharu
      if (editingId) await apiFetch(`/api/admin/promos/${editingId}`, { method: "PATCH", body: form });
      else await apiFetch("/api/admin/promos", { method: "POST", body: form });
      // Mesej berjaya
      setMessage({ type: "success", text: editingId ? "Promo dikemas kini" : "Promo baharu diterbitkan" });
      // Tutup borang
      setFormOpen(false);
      // Muat semula senarai
      await reload();
    } catch (err) {
      // Mesej ralat
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal simpan" });
    } finally {
      // Tamat simpan
      setSaving(false);
    }
  }

  // Padam promo
  async function handleDelete(p: Promo) {
    // Minta pengesahan
    if (!window.confirm(`Padam "${p.title}"?`)) return;
    // Cuba padam
    try {
      // Panggil API
      await apiFetch(`/api/admin/promos/${p.id}`, { method: "DELETE" });
      // Mesej berjaya
      setMessage({ type: "success", text: "Promo dipadam" });
      // Muat semula
      await reload();
    } catch (err) {
      // Mesej ralat
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal padam" });
    }
  }

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk + butang tambah */}
      <PageHeader
        title="Urus Promo / Berita"
        subtitle="Kandungan marketing untuk staff"
        action={
          !formOpen && (
            <Button onClick={openNew}>
              <Plus className="h-4 w-4" /> Baharu
            </Button>
          )
        }
      />

      {/* Mesej */}
      <Alert type="error">{error}</Alert>
      {message && !formOpen && <Alert type={message.type}>{message.text}</Alert>}

      {/* ===== BORANG ===== */}
      {formOpen && (
        <Card>
          {/* Tajuk borang + butang tutup */}
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{editingId ? "Edit Promo" : "Promo / Berita Baharu"}</h2>
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg p-2 hover:bg-stone-100 dark:hover:bg-neutral-800" aria-label="Tutup">
              <X className="h-5 w-5" />
            </button>
          </div>
          {/* Borang */}
          <form onSubmit={handleSave} className="space-y-3">
            {/* Mesej ralat dalam borang */}
            {message && <Alert type={message.type}>{message.text}</Alert>}
            {/* Kategori */}
            <div>
              <Label htmlFor="category">Kategori</Label>
              <Select id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as PromoCategory })}>
                <option value="PROMO">Promo</option>
                <option value="NEWS">Berita / Makluman</option>
              </Select>
            </div>
            {/* Tajuk */}
            <div>
              <Label htmlFor="title">Tajuk</Label>
              <Input id="title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="cth: Promo Upah Percuma Hujung Tahun" />
            </div>
            {/* Isi */}
            <div>
              <Label htmlFor="content">Kandungan</Label>
              <Textarea id="content" required rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Terangkan promo, syarat, produk terlibat..." />
            </div>
            {/* Pautan gambar */}
            <div>
              <Label htmlFor="imageUrl">Pautan Gambar (pilihan)</Label>
              <Input id="imageUrl" type="url" inputMode="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            {/* Tarikh mula & tamat */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="startDate">Tarikh Mula</Label>
                <Input id="startDate" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="endDate">Tarikh Tamat</Label>
                <Input id="endDate" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            {/* Nota tarikh */}
            <p className="text-xs text-stone-400">Kosongkan tarikh jika tiada had. Promo tamat akan disorok automatik daripada staff.</p>
            {/* Kotak semak: pin & terbit */}
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} className="h-5 w-5 accent-gold-500" />
                Pin di atas
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="h-5 w-5 accent-gold-500" />
                Terbitkan (staff boleh nampak)
              </label>
            </div>
            {/* Butang simpan & batal */}
            <div className="flex gap-2">
              <Button type="submit" loading={saving} className="flex-1">
                {editingId ? "Simpan Perubahan" : "Terbitkan"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* ===== SENARAI PROMO ===== */}
      {loading && !data ? (
        <Loading />
      ) : !data || data.promos.length === 0 ? (
        <EmptyState title="Belum ada promo" description='Tekan "Baharu" untuk tambah promo pertama.' />
      ) : (
        <div className="space-y-3">
          {data.promos.map((p) => {
            // Status paparan
            const status = promoStatus(p);
            // Pulangkan kad
            return (
              <Card key={p.id} className="flex items-start gap-3">
                {/* Gambar kecil */}
                {p.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                )}
                {/* Butiran */}
                <div className="min-w-0 flex-1">
                  {/* Badge */}
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <Badge color={status.color}>{status.label}</Badge>
                    <Badge color={p.category === "PROMO" ? "gold" : "blue"}>{p.category === "PROMO" ? "Promo" : "Berita"}</Badge>
                    {p.isPinned && <Pin className="h-3.5 w-3.5 text-gold-500" />}
                  </div>
                  {/* Tajuk */}
                  <p className="font-semibold">{p.title}</p>
                  {/* Tempoh */}
                  <p className="text-xs text-stone-500">
                    {p.startDate || p.endDate ? `${p.startDate ? formatDate(p.startDate) : "—"} hingga ${p.endDate ? formatDate(p.endDate) : "—"}` : `Dicipta ${formatDate(p.createdAt)}`}
                  </p>
                </div>
                {/* Butang edit & padam */}
                <div className="flex shrink-0 flex-col gap-1">
                  <Button variant="ghost" className="px-3" onClick={() => openEdit(p)} aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" className="px-3 text-red-600" onClick={() => handleDelete(p)} aria-label="Padam">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
