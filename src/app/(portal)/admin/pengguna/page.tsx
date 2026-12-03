// =====================================================================
// ADMIN: URUS PENGGUNA (/admin/pengguna)
// Lulus / tolak pendaftaran, gantung akaun, tukar peranan, reset kata laluan.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState } from "react";
// Import ikon
import { KeyRound, Search, Trash2 } from "lucide-react";
// Import komponen UI
import { Alert, Badge, Button, Card, Chip, EmptyState, Input, Loading, PageHeader } from "@/components/ui";
// Import context pengguna (untuk kenal akaun sendiri)
import { useUser } from "@/components/UserContext";
// Import fungsi API
import { apiFetch, useApi } from "@/lib/api-client";
// Import fungsi format
import { formatDate, timeAgo } from "@/lib/format";
// Import jenis data
import type { AdminUserRow, UserStatus } from "@/lib/types";

// Bentuk respons API pengguna
type UsersResponse = { users: AdminUserRow[]; summary: { total: number; pending: number; approved: number; online: number } };

// Label & warna bagi setiap status
const STATUS_INFO: Record<UserStatus, { label: string; color: "orange" | "green" | "red" | "gray" }> = {
  PENDING: { label: "Menunggu", color: "orange" }, // Menunggu kelulusan
  APPROVED: { label: "Aktif", color: "green" }, // Aktif
  REJECTED: { label: "Ditolak", color: "red" }, // Ditolak
  SUSPENDED: { label: "Digantung", color: "gray" }, // Digantung
};

// Pilihan penapis
type Filter = "PENDING" | "APPROVED" | "INACTIVE" | "ALL";

// Komponen halaman
export default function AdminUsersPage() {
  // Pengguna semasa (admin)
  const { user: me } = useUser();
  // Ambil senarai pengguna
  const { data, error, loading, reload } = useApi<UsersResponse>("/api/admin/users");
  // Penapis dipilih
  const [filter, setFilter] = useState<Filter>("PENDING");
  // Teks carian
  const [query, setQuery] = useState("");
  // ID pengguna yang sedang diproses
  const [busyId, setBusyId] = useState<string | null>(null);
  // Mesej tindakan
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  // Tapis senarai pengguna ikut status & carian
  const users = (data?.users ?? []).filter((u) => {
    // Tapis status
    const statusOk =
      filter === "ALL" || // Semua
      (filter === "INACTIVE" ? u.status === "REJECTED" || u.status === "SUSPENDED" : u.status === filter); // Ikut status
    // Tapis carian (nama, emel atau outlet)
    const q = query.trim().toLowerCase();
    // Cari dalam beberapa medan
    const queryOk = !q || [u.name, u.email, u.outlet ?? ""].some((v) => v.toLowerCase().includes(q));
    // Mesti lepas kedua-dua penapis
    return statusOk && queryOk;
  });

  // Fungsi umum untuk jalankan tindakan admin
  async function runAction(userId: string, action: () => Promise<string>) {
    // Tandakan pengguna sedang diproses
    setBusyId(userId);
    // Kosongkan mesej
    setMessage(null);
    // Cuba jalankan
    try {
      // Jalankan & dapatkan mesej berjaya
      const text = await action();
      // Papar mesej
      setMessage({ type: "success", text });
      // Muat semula senarai
      await reload();
    } catch (err) {
      // Papar ralat
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal" });
    } finally {
      // Tamat proses
      setBusyId(null);
    }
  }

  // Tukar status akaun
  function setStatus(u: AdminUserRow, status: UserStatus) {
    // Jalankan tindakan
    void runAction(u.id, async () => {
      // Panggil API
      await apiFetch(`/api/admin/users/${u.id}`, { method: "PATCH", body: { status } });
      // Mesej berjaya
      return `${u.name}: status ditukar kepada ${STATUS_INFO[status].label}`;
    });
  }

  // Tukar peranan STAFF ↔ ADMIN
  function toggleRole(u: AdminUserRow) {
    // Peranan baharu
    const role = u.role === "ADMIN" ? "STAFF" : "ADMIN";
    // Minta pengesahan
    if (!window.confirm(`Tukar ${u.name} menjadi ${role === "ADMIN" ? "ADMIN" : "STAFF biasa"}?`)) return;
    // Jalankan tindakan
    void runAction(u.id, async () => {
      // Panggil API
      await apiFetch(`/api/admin/users/${u.id}`, { method: "PATCH", body: { role } });
      // Mesej berjaya
      return `${u.name} kini ${role === "ADMIN" ? "Admin" : "Staff"}`;
    });
  }

  // Reset kata laluan
  function resetPassword(u: AdminUserRow) {
    // Minta pengesahan
    if (!window.confirm(`Reset kata laluan ${u.name}? Kata laluan lama tidak boleh digunakan lagi.`)) return;
    // Jalankan tindakan
    void runAction(u.id, async () => {
      // Panggil API & dapatkan kata laluan sementara
      const res = await apiFetch<{ tempPassword: string }>(`/api/admin/users/${u.id}/reset-password`, { method: "POST" });
      // Mesej mengandungi kata laluan sementara
      return `Kata laluan sementara ${u.name}: ${res.tempPassword} — beritahu staff & minta tukar di Profil.`;
    });
  }

  // Padam akaun
  function deleteUser(u: AdminUserRow) {
    // Minta pengesahan
    if (!window.confirm(`Padam akaun ${u.name} secara kekal?`)) return;
    // Jalankan tindakan
    void runAction(u.id, async () => {
      // Panggil API
      await apiFetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
      // Mesej berjaya
      return `Akaun ${u.name} dipadam`;
    });
  }

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader title="Urus Pengguna" subtitle="Lulus pendaftaran & kawal akses staff" />

      {/* Ringkasan nombor */}
      {data && (
        <div className="grid grid-cols-4 gap-2">
          <Stat label="Jumlah" value={data.summary.total} />
          <Stat label="Menunggu" value={data.summary.pending} highlight={data.summary.pending > 0} />
          <Stat label="Aktif" value={data.summary.approved} />
          <Stat label="Online" value={data.summary.online} />
        </div>
      )}

      {/* Penapis status */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={filter === "PENDING"} onClick={() => setFilter("PENDING")}>
          Menunggu {data ? `(${data.summary.pending})` : ""}
        </Chip>
        <Chip active={filter === "APPROVED"} onClick={() => setFilter("APPROVED")}>
          Aktif
        </Chip>
        <Chip active={filter === "INACTIVE"} onClick={() => setFilter("INACTIVE")}>
          Ditolak / Digantung
        </Chip>
        <Chip active={filter === "ALL"} onClick={() => setFilter("ALL")}>
          Semua
        </Chip>
      </div>

      {/* Kotak carian */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <Input placeholder="Cari nama, emel atau outlet" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
      </div>

      {/* Mesej */}
      <Alert type="error">{error}</Alert>
      {message && <Alert type={message.type}>{message.text}</Alert>}

      {/* Senarai pengguna */}
      {loading && !data ? (
        <Loading />
      ) : users.length === 0 ? (
        <EmptyState title="Tiada pengguna dalam kategori ini" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {users.map((u) => {
            // Adakah ini akaun admin sendiri?
            const isMe = u.id === me.id;
            // Adakah sedang diproses?
            const busy = busyId === u.id;
            // Pulangkan kad pengguna
            return (
              <Card key={u.id}>
                {/* Baris atas: nama & status */}
                <div className="flex items-start justify-between gap-2">
                  {/* Nama & emel */}
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-semibold">
                      {/* Titik hijau jika online */}
                      <span className={`h-2 w-2 shrink-0 rounded-full ${u.isOnline ? "bg-emerald-500" : "bg-stone-300 dark:bg-neutral-600"}`} />
                      {u.name} {isMe && <span className="text-xs text-stone-400">(anda)</span>}
                    </p>
                    <p className="truncate text-sm text-stone-500">{u.email}</p>
                  </div>
                  {/* Badge status & peranan */}
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge color={STATUS_INFO[u.status].color}>{STATUS_INFO[u.status].label}</Badge>
                    {u.role === "ADMIN" && <Badge color="gold">Admin</Badge>}
                  </div>
                </div>

                {/* Butiran */}
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <dt className="text-stone-400">Outlet</dt>
                  <dd className="text-right">{u.outlet ?? "—"}</dd>
                  <dt className="text-stone-400">Telefon</dt>
                  <dd className="text-right">{u.phone ?? "—"}</dd>
                  <dt className="text-stone-400">Daftar</dt>
                  <dd className="text-right">{formatDate(u.createdAt)}</dd>
                  <dt className="text-stone-400">Login terakhir</dt>
                  <dd className="text-right">{timeAgo(u.lastLoginAt)}</dd>
                  <dt className="text-stone-400">Aktif terakhir</dt>
                  <dd className="text-right">{u.isOnline ? <span className="font-semibold text-emerald-600">Online sekarang</span> : timeAgo(u.lastSeenAt)}</dd>
                </dl>

                {/* Butang tindakan (bukan untuk akaun sendiri) */}
                {!isMe && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3 dark:border-neutral-800">
                    {/* PENDING: Lulus / Tolak */}
                    {u.status === "PENDING" && (
                      <>
                        <Button className="flex-1" loading={busy} onClick={() => setStatus(u, "APPROVED")}>
                          Lulus
                        </Button>
                        <Button className="flex-1" variant="secondary" disabled={busy} onClick={() => setStatus(u, "REJECTED")}>
                          Tolak
                        </Button>
                      </>
                    )}
                    {/* APPROVED: Gantung / tukar peranan / reset */}
                    {u.status === "APPROVED" && (
                      <>
                        <Button variant="secondary" disabled={busy} onClick={() => setStatus(u, "SUSPENDED")}>
                          Gantung
                        </Button>
                        <Button variant="secondary" disabled={busy} onClick={() => toggleRole(u)}>
                          {u.role === "ADMIN" ? "Jadikan Staff" : "Jadikan Admin"}
                        </Button>
                        <Button variant="ghost" disabled={busy} onClick={() => resetPassword(u)} aria-label="Reset kata laluan">
                          <KeyRound className="h-4 w-4" /> Reset
                        </Button>
                      </>
                    )}
                    {/* REJECTED / SUSPENDED: Aktifkan semula / Padam */}
                    {(u.status === "REJECTED" || u.status === "SUSPENDED") && (
                      <>
                        <Button className="flex-1" loading={busy} onClick={() => setStatus(u, "APPROVED")}>
                          Aktifkan
                        </Button>
                        <Button variant="danger" disabled={busy} onClick={() => deleteUser(u)} aria-label="Padam">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Kotak nombor ringkasan
function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  // Pulangkan kotak
  return (
    <div className={`rounded-xl border p-2.5 text-center ${highlight ? "border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/40" : "border-stone-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"}`}>
      {/* Nombor */}
      <p className="text-xl font-bold">{value}</p>
      {/* Label */}
      <p className="text-[11px] text-stone-500">{label}</p>
    </div>
  );
}
