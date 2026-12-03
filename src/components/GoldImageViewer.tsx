// =====================================================================
// PAPARAN GAMBAR HARGA EMAS — senarai gambar + paparan skrin penuh
// Tekan gambar untuk besarkan, kemudian boleh Kongsi / Simpan.
// =====================================================================

// Komponen ini berjalan di browser
"use client";

// Import hook React
import { useEffect, useState } from "react";
// Import ikon
import { Download, ExternalLink, Share2, X } from "lucide-react";
// Import jenis data
import type { GoldPriceImage } from "@/lib/types";

// Bina URL gambar daripada ID
export function goldImageUrl(id: string): string {
  // Laluan API yang memulangkan fail gambar
  return `/api/gold-prices/images/${id}`;
}

// Komponen senarai gambar bagi satu kemas kini
// variant "full" = gambar selebar skrin (staff), "grid" = gambar kecil 3 sebaris (senarai admin)
export function GoldImageList({ images, priceDate, variant = "full" }: { images: GoldPriceImage[]; priceDate: string; variant?: "full" | "grid" }) {
  // Indeks gambar yang sedang dibesarkan (null = tiada)
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Paparan
  return (
    <>
      {/* Senarai gambar: selebar skrin atau grid kecil */}
      <div className={variant === "grid" ? "grid grid-cols-3 gap-2" : "space-y-3"}>
        {images.map((img, i) => (
          <button
            key={img.id} // Kunci unik
            type="button" // Bukan submit
            onClick={() => setOpenIndex(i)} // Buka skrin penuh
            className="block w-full overflow-hidden rounded-xl border border-stone-200 bg-white transition active:scale-[0.99] dark:border-neutral-800"
            aria-label={`Besarkan gambar ${i + 1}`} // Untuk pembaca skrin
          >
            {/* Gambar (lebar & tinggi asal elak halaman "melompat" semasa memuat) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={goldImageUrl(img.id)} alt={`Harga emas ${priceDate} (${i + 1})`} width={img.width ?? undefined} height={img.height ?? undefined} className={variant === "grid" ? "aspect-square w-full object-cover" : "h-auto w-full"} loading={i === 0 ? "eager" : "lazy"} />
          </button>
        ))}
      </div>
      {/* Paparan skrin penuh (jika ada gambar dipilih) */}
      {openIndex !== null && <Lightbox images={images} index={openIndex} priceDate={priceDate} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />}
    </>
  );
}

// Paparan skrin penuh
function Lightbox({
  images, // Semua gambar
  index, // Gambar semasa
  priceDate, // Tarikh (untuk nama fail)
  onChange, // Tukar gambar
  onClose, // Tutup
}: {
  images: GoldPriceImage[];
  index: number;
  priceDate: string;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  // Gambar semasa
  const img = images[index];
  // URL gambar semasa
  const url = goldImageUrl(img.id);
  // Nama fail bila disimpan / dikongsi
  const fileName = `harga-emas-sitijewels-${priceDate}-${index + 1}.jpg`;
  // Mesej status kongsi
  const [status, setStatus] = useState<string | null>(null);

  // Kunci scroll halaman belakang & benarkan butang Escape untuk tutup
  useEffect(() => {
    // Simpan nilai overflow asal
    const prev = document.body.style.overflow;
    // Kunci scroll
    document.body.style.overflow = "hidden";
    // Fungsi tekan kekunci
    const onKey = (e: KeyboardEvent) => {
      // Escape = tutup
      if (e.key === "Escape") onClose();
    };
    // Dengar kekunci
    window.addEventListener("keydown", onKey);
    // Pulihkan bila ditutup
    return () => {
      // Pulihkan scroll
      document.body.style.overflow = prev;
      // Berhenti dengar kekunci
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Kongsi gambar (WhatsApp, Telegram, dsb.) atau muat turun jika tidak disokong
  async function share() {
    // Kosongkan status
    setStatus(null);
    // Cuba kongsi
    try {
      // Ambil fail gambar
      const blob = await (await fetch(url)).blob();
      // Bina objek File untuk dikongsi
      const file = new File([blob], fileName, { type: blob.type });
      // Jika telefon menyokong kongsi fail
      if (navigator.canShare?.({ files: [file] })) {
        // Buka menu kongsi telefon
        await navigator.share({ files: [file], title: `Harga Emas SITI JEWELS ${priceDate}` });
        // Selesai
        return;
      }
      // Jika tidak disokong, muat turun sahaja
      const a = document.createElement("a");
      // Set URL muat turun
      a.href = URL.createObjectURL(blob);
      // Set nama fail
      a.download = fileName;
      // Klik secara automatik
      a.click();
      // Papar mesej
      setStatus("Gambar dimuat turun");
    } catch (err) {
      // Pengguna batal menu kongsi — bukan ralat sebenar
      if (err instanceof DOMException && err.name === "AbortError") return;
      // Ralat lain
      setStatus("Gagal kongsi gambar");
    }
  }

  // Paparan skrin penuh
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black" role="dialog" aria-modal="true">
      {/* Bar atas: kiraan & butang tutup */}
      <div className="flex items-center justify-between px-3 py-2 text-white">
        {/* Kiraan gambar */}
        <span className="text-sm">
          {index + 1} / {images.length}
        </span>
        {/* Butang tutup */}
        <button type="button" onClick={onClose} className="rounded-full p-2.5 hover:bg-white/10" aria-label="Tutup">
          <X className="h-6 w-6" />
        </button>
      </div>
      {/* Gambar besar (boleh scroll & zoom dengan jari) */}
      <div className="flex flex-1 items-center justify-center overflow-auto px-2" onClick={onClose}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
      </div>
      {/* Bar bawah: navigasi & tindakan */}
      <div className="pb-safe space-y-2 px-3 pt-2 pb-3">
        {/* Titik navigasi jika lebih dari satu gambar */}
        {images.length > 1 && (
          <div className="flex justify-center gap-2">
            {images.map((im, i) => (
              <button key={im.id} type="button" onClick={() => onChange(i)} className={`h-2.5 w-2.5 rounded-full ${i === index ? "bg-gold-400" : "bg-white/40"}`} aria-label={`Gambar ${i + 1}`} />
            ))}
          </div>
        )}
        {/* Mesej status */}
        {status && <p className="text-center text-xs text-white/70">{status}</p>}
        {/* Butang tindakan */}
        <div className="grid grid-cols-3 gap-2">
          {/* Gambar sebelum */}
          <button type="button" disabled={index === 0} onClick={() => onChange(index - 1)} className="min-h-11 rounded-xl bg-white/10 text-sm font-semibold text-white disabled:opacity-30">
            ‹ Sebelum
          </button>
          {/* Kongsi / simpan */}
          <button type="button" onClick={share} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-gold-500 text-sm font-semibold text-white">
            {typeof navigator !== "undefined" && "share" in navigator ? <Share2 className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            Kongsi
          </button>
          {/* Gambar seterusnya */}
          <button type="button" disabled={index === images.length - 1} onClick={() => onChange(index + 1)} className="min-h-11 rounded-xl bg-white/10 text-sm font-semibold text-white disabled:opacity-30">
            Seterusnya ›
          </button>
        </div>
        {/* Pautan buka saiz penuh (untuk zoom lebih besar) */}
        <a href={url} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 py-1 text-xs text-white/70">
          <ExternalLink className="h-3.5 w-3.5" /> Buka saiz penuh
        </a>
      </div>
    </div>
  );
}
