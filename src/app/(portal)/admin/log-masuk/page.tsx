// =====================================================================
// ADMIN: LOG MASUK & ONLINE (/admin/log-masuk)
// Siapa sedang online + rekod semua cubaan login (berjaya & gagal).
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState } from "react";
// Import ikon
import { CheckCircle2, RefreshCw, Smartphone, XCircle } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, Chip, EmptyState, Loading, PageHeader } from "@/components/ui";
// Import hook API
import { useApi } from "@/lib/api-client";
// Import fungsi format
import { describeDevice, formatDateTime, timeAgo } from "@/lib/format";
// Import jenis data
import type { AdminUserRow, LoginLog } from "@/lib/types";

// Komponen halaman
export default function LoginLogsPage() {
  // Penapis log: semua / berjaya / gagal
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");
  // Ambil log ikut penapis (URL berubah → data diambil semula)
  const logs = useApi<{ logs: LoginLog[] }>(`/api/admin/login-logs?limit=150&filter=${filter}`);
  // Ambil senarai pengguna untuk bahagian "online"
  const users = useApi<{ users: AdminUserRow[] }>("/api/admin/users");
  // Pengguna yang sedang online
  const online = (users.data?.users ?? []).filter((u) => u.isOnline);

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk + butang muat semula */}
      <PageHeader
        title="Log Masuk & Online"
        subtitle="Pantau siapa yang login ke portal"
        action={
          <Button
            variant="secondary" // Gaya biasa
            className="px-3" // Butang kecil
            aria-label="Muat semula" // Untuk pembaca skrin
            onClick={() => {
              // Muat semula kedua-dua senarai
              void logs.reload();
              void users.reload();
            }}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        }
      />

      {/* ===== SEDANG ONLINE ===== */}
      <Card>
        {/* Tajuk */}
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Sedang Online ({online.length})
        </h2>
        {/* Senarai online */}
        {users.loading && !users.data ? (
          <Loading />
        ) : online.length === 0 ? (
          <p className="text-sm text-stone-500">Tiada pengguna online dalam 5 minit terakhir.</p>
        ) : (
          <ul className="divide-y divide-stone-100 dark:divide-neutral-800">
            {online.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2 text-sm">
                {/* Nama & outlet */}
                <span>
                  <span className="font-medium">{u.name}</span> <span className="text-stone-400">· {u.outlet ?? "—"}</span>
                </span>
                {/* Masa aktif */}
                <span className="text-xs text-stone-500">{timeAgo(u.lastSeenAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* ===== REKOD LOGIN ===== */}
      <div>
        {/* Tajuk bahagian */}
        <h2 className="mb-2 font-semibold">Rekod Log Masuk</h2>
        {/* Penapis */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>
            Semua
          </Chip>
          <Chip active={filter === "success"} onClick={() => setFilter("success")}>
            Berjaya
          </Chip>
          <Chip active={filter === "failed"} onClick={() => setFilter("failed")}>
            Gagal
          </Chip>
        </div>

        {/* Ralat */}
        <Alert type="error">{logs.error}</Alert>

        {/* Senarai log */}
        {logs.loading && !logs.data ? (
          <Loading />
        ) : !logs.data || logs.data.logs.length === 0 ? (
          <EmptyState title="Tiada rekod" />
        ) : (
          <Card className="p-0">
            <ul className="divide-y divide-stone-100 dark:divide-neutral-800">
              {logs.data.logs.map((log) => (
                <li key={log.id} className="flex items-start gap-3 p-3">
                  {/* Ikon berjaya / gagal */}
                  {log.success ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />}
                  {/* Butiran */}
                  <div className="min-w-0 flex-1">
                    {/* Nama / emel */}
                    <p className="truncate text-sm font-semibold">{log.name ?? log.email}</p>
                    {/* Emel (jika nama ada) */}
                    {log.name && <p className="truncate text-xs text-stone-500">{log.email}</p>}
                    {/* Sebab gagal */}
                    {!log.success && log.reason && (
                      <div className="mt-1">
                        <Badge color="red">{log.reason}</Badge>
                      </div>
                    )}
                    {/* Peranti & IP */}
                    <p className="mt-1 flex items-center gap-1 text-xs text-stone-400">
                      <Smartphone className="h-3 w-3" /> {describeDevice(log.userAgent)} {log.ip ? `· ${log.ip}` : ""}
                    </p>
                  </div>
                  {/* Masa */}
                  <span className="shrink-0 text-right text-xs text-stone-500">{formatDateTime(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
