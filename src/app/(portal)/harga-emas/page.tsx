// =====================================================================
// HALAMAN HARGA EMAS HARI INI (/harga-emas)
// Papar gambar jadual harga terkini yang admin upload + sejarah.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState } from "react";
// Import ikon
import { ChevronDown, Images, RefreshCw } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, EmptyState, Loading, PageHeader, cn } from "@/components/ui";
// Import paparan gambar
import { GoldImageList, goldImageUrl } from "@/components/GoldImageViewer";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, formatDateTime } from "@/lib/format";
// Import jenis data
import type { GoldPriceResponse } from "@/lib/types";

// Komponen halaman
export default function GoldPricePage() {
  // Ambil kemas kini terkini + 9 sebelumnya
  const { data, error, loading, reload } = useApi<GoldPriceResponse>("/api/gold-prices?limit=10");
  // ID kemas kini lama yang sedang dibuka dalam bahagian sejarah
  const [openId, setOpenId] = useState<string | null>(null);
  // Kemas kini terkini
  const latest = data?.latest ?? null;

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk + butang muat semula */}
      <PageHeader
        title="Harga Emas Hari Ini"
        subtitle={latest ? `Kemas kini ${formatDateTime(latest.createdAt)}` : undefined}
        action={
          <Button variant="secondary" onClick={() => reload()} aria-label="Muat semula" className="px-3">
            <RefreshCw className="h-4 w-4" />
          </Button>
        }
      />

      {/* Ralat */}
      <Alert type="error">{error}</Alert>

      {/* Loading / tiada data / gambar terkini */}
      {loading && !data ? (
        <Loading />
      ) : !latest ? (
        <EmptyState title="Harga belum dikemas kini" description="Admin akan upload gambar harga emas di sini." />
      ) : (
        <>
          {/* Amaran jika harga bukan untuk hari ini */}
          {latest.priceDate !== data?.today && <Alert type="error">Harga hari ini belum dikemas kini. Di bawah ialah harga terakhir ({formatDate(latest.priceDate)}).</Alert>}

          {/* Maklumat tarikh & catatan */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Tarikh harga */}
            <Badge color={latest.priceDate === data?.today ? "green" : "orange"}>{formatDate(latest.priceDate)}</Badge>
            {/* Bilangan gambar */}
            <span className="text-xs text-stone-500">{latest.images.length} gambar · tekan untuk besarkan</span>
          </div>
          {/* Catatan admin */}
          {latest.note && <Card className="border-gold-200 bg-gold-50 text-sm dark:border-gold-900/60 dark:bg-gold-900/20">{latest.note}</Card>}

          {/* Gambar-gambar harga terkini */}
          <GoldImageList images={latest.images} priceDate={latest.priceDate} />
        </>
      )}

      {/* Sejarah kemas kini sebelum ini */}
      {data && data.history.length > 0 && (
        <section className="pt-2">
          {/* Tajuk */}
          <h2 className="mb-2 font-semibold">Harga Sebelum Ini</h2>
          {/* Senarai */}
          <div className="space-y-2">
            {data.history.map((post) => {
              // Adakah sedang dibuka?
              const open = openId === post.id;
              // Pulangkan satu kad sejarah
              return (
                <Card key={post.id} className="p-0">
                  {/* Baris tajuk (tekan untuk buka / tutup) */}
                  <button type="button" onClick={() => setOpenId(open ? null : post.id)} className="flex w-full items-center gap-3 p-3 text-left">
                    {/* Gambar kecil pertama */}
                    {post.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={goldImageUrl(post.images[0].id)} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" loading="lazy" />
                    ) : (
                      <Images className="h-12 w-12 shrink-0 p-3 text-stone-400" />
                    )}
                    {/* Tarikh & bilangan gambar */}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{formatDate(post.priceDate)}</p>
                      <p className="truncate text-xs text-stone-500">
                        {post.images.length} gambar{post.note ? ` · ${post.note}` : ""}
                      </p>
                    </div>
                    {/* Anak panah */}
                    <ChevronDown className={cn("h-5 w-5 shrink-0 text-stone-400 transition", open && "rotate-180")} />
                  </button>
                  {/* Gambar penuh bila dibuka */}
                  {open && (
                    <div className="border-t border-stone-100 p-3 dark:border-neutral-800">
                      <GoldImageList images={post.images} priceDate={post.priceDate} />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
