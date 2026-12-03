// =====================================================================
// HALAMAN MARKETING NEWS / PROMO (/promosi)
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState } from "react";
// Import ikon
import { CalendarDays, Pin } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Card, Chip, EmptyState, Loading, PageHeader } from "@/components/ui";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import fungsi format tarikh
import { formatDate } from "@/lib/format";
// Import jenis data
import type { Promo, PromoCategory } from "@/lib/types";

// Komponen halaman
export default function PromoPage() {
  // Ambil promo aktif
  const { data, error, loading } = useApi<{ promos: Promo[] }>("/api/promos");
  // Penapis kategori: ALL / PROMO / NEWS
  const [filter, setFilter] = useState<"ALL" | PromoCategory>("ALL");
  // Senarai promo selepas ditapis
  const promos = (data?.promos ?? []).filter((p) => filter === "ALL" || p.category === filter);

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader title="Marketing News / Promo" subtitle="Promosi & berita terkini untuk outlet" />

      {/* Butang penapis */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={filter === "ALL"} onClick={() => setFilter("ALL")}>
          Semua
        </Chip>
        <Chip active={filter === "PROMO"} onClick={() => setFilter("PROMO")}>
          Promo
        </Chip>
        <Chip active={filter === "NEWS"} onClick={() => setFilter("NEWS")}>
          Berita
        </Chip>
      </div>

      {/* Ralat */}
      <Alert type="error">{error}</Alert>

      {/* Loading / kosong / senarai */}
      {loading ? (
        <Loading />
      ) : promos.length === 0 ? (
        <EmptyState title="Tiada promo buat masa ini" description="Admin akan kemas kini promo terkini di sini." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Satu kad bagi setiap promo */}
          {promos.map((p) => (
            <Card key={p.id} className="overflow-hidden p-0">
              {/* Gambar promo (jika ada) */}
              {p.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.title} className="aspect-video w-full object-cover" loading="lazy" />
              )}
              {/* Kandungan teks */}
              <div className="p-4">
                {/* Badge kategori & pin */}
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Badge color={p.category === "PROMO" ? "gold" : "blue"}>{p.category === "PROMO" ? "Promo" : "Berita"}</Badge>
                  {p.isPinned && (
                    <Badge color="orange">
                      <Pin className="h-3 w-3" /> Penting
                    </Badge>
                  )}
                </div>
                {/* Tajuk */}
                <h2 className="text-lg font-bold">{p.title}</h2>
                {/* Tempoh promo (jika ada) */}
                {(p.startDate || p.endDate) && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {p.startDate ? formatDate(p.startDate) : "Sekarang"} – {p.endDate ? formatDate(p.endDate) : "Sehingga diberitahu"}
                  </p>
                )}
                {/* Isi (kekalkan baris baharu) */}
                <p className="mt-2 text-sm whitespace-pre-line text-stone-700 dark:text-stone-300">{p.content}</p>
                {/* Tarikh diterbitkan */}
                <p className="mt-3 text-[11px] text-stone-400">Diterbitkan {formatDate(p.createdAt)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
