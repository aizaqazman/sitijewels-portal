// =====================================================================
// ADMIN: UPLOAD GAMBAR HARGA EMAS (/admin/harga-emas)
// Admin pilih gambar jadual harga (dari galeri / kamera / screenshot),
// semak pratonton, kemudian upload. Staff terus nampak gambar terkini.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useRef, useState, type FormEvent } from "react";
// Import ikon
import { ArrowDown, ArrowUp, ImagePlus, Trash2, Upload, X } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, Input, Label, Loading, PageHeader } from "@/components/ui";
// Import paparan gambar
import { GoldImageList } from "@/components/GoldImageViewer";
// Import fungsi API
import { apiFetch, useApi } from "@/lib/api-client";
// Import fungsi mampat gambar
import { formatBytes, prepareImage, type PreparedImage } from "@/lib/compress-image";
// Import fungsi format
import { formatDate, formatDateTime, todayMY } from "@/lib/format";
// Import had bilangan & saiz
import { MAX_GOLD_IMAGES, MAX_GOLD_UPLOAD_BYTES } from "@/lib/constants";
// Import jenis data
import type { GoldPricePost, GoldPriceResponse } from "@/lib/types";

// Komponen halaman
export default function AdminGoldPage() {
  // Ambil senarai kemas kini (termasuk tarikh masa depan)
  const { data, loading, reload } = useApi<GoldPriceResponse>("/api/admin/gold-prices");
  // Tarikh harga (default hari ini)
  const [date, setDate] = useState(todayMY());
  // Catatan (pilihan)
  const [note, setNote] = useState("");
  // Gambar yang sudah dipilih & diproses
  const [images, setImages] = useState<PreparedImage[]>([]);
  // Status sedang memproses gambar yang dipilih
  const [processing, setProcessing] = useState(false);
  // Status sedang upload
  const [uploading, setUploading] = useState(false);
  // Mesej
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Rujukan kepada input fail (untuk kosongkan selepas pilih)
  const fileInput = useRef<HTMLInputElement>(null);

  // Jumlah saiz semua gambar dipilih
  const totalBytes = images.reduce((sum, img) => sum + img.blob.size, 0);
  // Semua kemas kini (terkini + sejarah) untuk senarai bawah
  const posts: GoldPricePost[] = data ? [...(data.latest ? [data.latest] : []), ...data.history] : [];

  // Buang URL pratonton dari memori bila halaman ditutup
  useEffect(() => {
    // Fungsi pembersihan
    return () => images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    // Hanya bila keluar halaman
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bila admin pilih fail
  async function handleFiles(fileList: FileList | null) {
    // Jika tiada fail, berhenti
    if (!fileList || fileList.length === 0) return;
    // Kosongkan mesej
    setMessage(null);
    // Ruang yang masih ada
    const room = MAX_GOLD_IMAGES - images.length;
    // Ambil fail ikut ruang yang ada
    const selected = Array.from(fileList).slice(0, room);
    // Beri amaran jika terlebih
    if (fileList.length > room) setMessage({ type: "error", text: `Maksimum ${MAX_GOLD_IMAGES} gambar. Hanya ${room} gambar pertama diambil.` });
    // Mula proses
    setProcessing(true);
    // Senarai hasil
    const prepared: PreparedImage[] = [];
    // Proses setiap fail
    for (const file of selected) {
      // Cuba proses
      try {
        // Mampatkan / sediakan gambar
        prepared.push(await prepareImage(file));
      } catch (err) {
        // Papar ralat bagi fail ini
        setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal memproses gambar" });
      }
    }
    // Tambah ke senarai sedia ada
    setImages((prev) => [...prev, ...prepared]);
    // Tamat proses
    setProcessing(false);
    // Kosongkan input supaya fail sama boleh dipilih semula
    if (fileInput.current) fileInput.current.value = "";
  }

  // Buang satu gambar dari senarai
  function removeImage(index: number) {
    // Buang URL pratonton dari memori
    URL.revokeObjectURL(images[index].previewUrl);
    // Buang dari senarai
    setImages(images.filter((_, i) => i !== index));
  }

  // Tukar susunan gambar (naik / turun)
  function moveImage(index: number, direction: -1 | 1) {
    // Kedudukan baharu
    const target = index + direction;
    // Abaikan jika di luar senarai
    if (target < 0 || target >= images.length) return;
    // Salin senarai
    const next = [...images];
    // Tukar kedudukan dua gambar
    [next[index], next[target]] = [next[target], next[index]];
    // Simpan
    setImages(next);
  }

  // Upload gambar
  async function handleUpload(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Kosongkan mesej
    setMessage(null);
    // Mesti ada gambar
    if (images.length === 0) {
      // Papar ralat
      setMessage({ type: "error", text: "Sila pilih sekurang-kurangnya satu gambar" });
      // Berhenti
      return;
    }
    // Semak jumlah saiz
    if (totalBytes > MAX_GOLD_UPLOAD_BYTES) {
      // Papar ralat
      setMessage({ type: "error", text: "Jumlah saiz gambar melebihi 4 MB. Buang satu atau dua gambar." });
      // Berhenti
      return;
    }
    // Bina borang multipart
    const form = new FormData();
    // Tarikh
    form.append("date", date);
    // Catatan
    form.append("note", note);
    // Setiap gambar beserta saiznya (ikut susunan)
    images.forEach((img, i) => {
      // Fail gambar
      form.append("images", img.blob, `harga-${i + 1}.${img.blob.type === "image/png" ? "png" : img.blob.type === "image/webp" ? "webp" : "jpg"}`);
      // Lebar
      form.append("widths", String(img.width));
      // Tinggi
      form.append("heights", String(img.height));
    });
    // Mula upload
    setUploading(true);
    // Cuba upload
    try {
      // Hantar ke backend (bukan apiFetch kerana ini FormData, bukan JSON)
      const res = await fetch("/api/admin/gold-prices", { method: "POST", body: form });
      // Baca respons
      const json = (await res.json().catch(() => null)) as { ok: boolean; data?: { message: string }; error?: string } | null;
      // Jika gagal
      if (!res.ok || !json?.ok) throw new Error(json?.error ?? (res.status === 413 ? "Saiz gambar terlalu besar" : "Gagal upload. Sila cuba lagi."));
      // Buang URL pratonton
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      // Kosongkan borang
      setImages([]);
      // Kosongkan catatan
      setNote("");
      // Mesej berjaya
      setMessage({ type: "success", text: `${json.data?.message ?? "Berjaya"}. Staff kini boleh lihat harga terkini.` });
      // Muat semula senarai
      await reload();
    } catch (err) {
      // Mesej ralat
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal upload" });
    } finally {
      // Tamat upload
      setUploading(false);
    }
  }

  // Padam satu kemas kini
  async function handleDelete(post: GoldPricePost) {
    // Minta pengesahan
    if (!window.confirm(`Padam harga ${formatDate(post.priceDate)} (${post.images.length} gambar)?`)) return;
    // Cuba padam
    try {
      // Panggil API
      await apiFetch(`/api/admin/gold-prices/${post.id}`, { method: "DELETE" });
      // Mesej berjaya
      setMessage({ type: "success", text: "Kemas kini harga dipadam" });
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
      {/* Tajuk */}
      <PageHeader title="Upload Harga Emas" subtitle="Gambar jadual harga yang staff akan nampak" />

      {/* Mesej */}
      {message && <Alert type={message.type}>{message.text}</Alert>}

      {/* ===== BORANG UPLOAD ===== */}
      <Card>
        <form onSubmit={handleUpload} className="space-y-4">
          {/* Tarikh */}
          <div>
            <Label htmlFor="date">Tarikh Harga</Label>
            <Input id="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          {/* Kotak pilih gambar */}
          <div>
            <Label>Gambar Harga ({images.length}/{MAX_GOLD_IMAGES})</Label>
            {/* Input fail tersembunyi (dibuka oleh butang di bawah) */}
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/*" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
            {/* Butang besar untuk pilih gambar */}
            {images.length < MAX_GOLD_IMAGES && (
              <button
                type="button" // Bukan submit
                onClick={() => fileInput.current?.click()} // Buka galeri / kamera
                disabled={processing} // Lumpuh semasa proses
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gold-300 bg-gold-50/50 px-4 py-6 text-sm font-semibold text-gold-700 transition hover:bg-gold-50 disabled:opacity-60 dark:border-gold-800 dark:bg-gold-900/10 dark:text-gold-300"
              >
                {/* Ikon */}
                <ImagePlus className="h-8 w-8" />
                {/* Teks */}
                {processing ? "Sedang memproses gambar..." : images.length === 0 ? "Pilih gambar dari galeri / kamera" : "Tambah gambar lagi"}
                {/* Panduan */}
                <span className="text-xs font-normal text-stone-500">JPG, PNG atau screenshot · boleh pilih beberapa sekali gus</span>
              </button>
            )}
          </div>

          {/* Pratonton gambar dipilih */}
          {images.length > 0 && (
            <div className="space-y-2">
              {images.map((img, i) => (
                <div key={img.previewUrl} className="flex items-center gap-3 rounded-xl border border-stone-200 p-2 dark:border-neutral-800">
                  {/* Gambar kecil */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.previewUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                  {/* Nama & saiz */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {i + 1}. {img.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {img.width}×{img.height} · {formatBytes(img.blob.size)}
                    </p>
                  </div>
                  {/* Butang susun naik */}
                  <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="rounded-lg p-2 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-neutral-800" aria-label="Naik">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  {/* Butang susun turun */}
                  <button type="button" onClick={() => moveImage(i, 1)} disabled={i === images.length - 1} className="rounded-lg p-2 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-neutral-800" aria-label="Turun">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  {/* Butang buang */}
                  <button type="button" onClick={() => removeImage(i)} className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40" aria-label="Buang">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {/* Jumlah saiz */}
              <p className={`text-right text-xs ${totalBytes > MAX_GOLD_UPLOAD_BYTES ? "font-semibold text-red-600" : "text-stone-400"}`}>Jumlah: {formatBytes(totalBytes)} / 4 MB</p>
            </div>
          )}

          {/* Catatan (pilihan) */}
          <div>
            <Label htmlFor="note">Catatan (pilihan)</Label>
            <Input id="note" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="cth: Harga naik RM3 berbanding semalam" />
          </div>

          {/* Butang upload */}
          <Button type="submit" loading={uploading} disabled={processing || images.length === 0} className="w-full">
            <Upload className="h-4 w-4" /> Upload Harga {formatDate(date)}
          </Button>
        </form>
      </Card>

      {/* ===== SENARAI KEMAS KINI SEBELUM INI ===== */}
      <section>
        {/* Tajuk */}
        <h2 className="mb-2 font-semibold">Kemas Kini Terdahulu</h2>
        {/* Senarai */}
        {loading && !data ? (
          <Loading />
        ) : posts.length === 0 ? (
          <p className="text-sm text-stone-500">Belum ada gambar harga diupload.</p>
        ) : (
          <div className="space-y-3">
            {posts.map((post, idx) => (
              <Card key={post.id}>
                {/* Baris tajuk: tarikh, status & butang padam */}
                <div className="mb-2 flex items-start justify-between gap-2">
                  {/* Maklumat */}
                  <div>
                    {/* Tarikh + badge */}
                    <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                      {formatDate(post.priceDate)}
                      {idx === 0 && post.priceDate <= (data?.today ?? "") && <Badge color="green">Dipapar kepada staff</Badge>}
                      {post.priceDate > (data?.today ?? "") && <Badge color="orange">Tarikh akan datang</Badge>}
                    </p>
                    {/* Masa & siapa upload */}
                    <p className="text-xs text-stone-500">
                      {formatDateTime(post.createdAt)}
                      {post.createdByName ? ` · oleh ${post.createdByName}` : ""}
                    </p>
                    {/* Catatan */}
                    {post.note && <p className="mt-1 text-sm">{post.note}</p>}
                  </div>
                  {/* Butang padam */}
                  <Button variant="ghost" className="px-3 text-red-600" onClick={() => handleDelete(post)} aria-label="Padam">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {/* Gambar-gambar (paparan grid kecil, tekan untuk besarkan) */}
                <GoldImageList images={post.images} priceDate={post.priceDate} variant="grid" />
              </Card>
            ))}
          </div>
        )}
        {/* Nota storan */}
        <p className="mt-3 text-xs text-stone-400">Kemas kini lebih lama daripada 60 hari dipadam automatik untuk jimat storan (5 terkini sentiasa disimpan).</p>
      </section>
    </div>
  );
}
