// =====================================================================
// HALAMAN PROFIL (/profil) — kemas kini maklumat & tukar kata laluan
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState, type FormEvent } from "react";
// Import komponen UI
import { Alert, Badge, Button, Card, Input, Label, PageHeader, Select } from "@/components/ui";
// Import context pengguna
import { useUser } from "@/components/UserContext";
// Import fungsi panggil API
import { apiFetch } from "@/lib/api-client";
// Import senarai outlet
import { OUTLETS } from "@/lib/constants";
// Import format tarikh
import { formatDate } from "@/lib/format";
// Import jenis data
import type { PublicUser } from "@/lib/types";

// Komponen halaman profil
export default function ProfilePage() {
  // Pengguna semasa & fungsi kemas kini
  const { user, setUser } = useUser();

  // ----- Borang profil -----
  // Nilai borang profil (mula dengan data sedia ada)
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone ?? "", outlet: user.outlet ?? "" });
  // Mesej profil
  const [profileMsg, setProfileMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Status simpan profil
  const [savingProfile, setSavingProfile] = useState(false);

  // ----- Borang kata laluan -----
  // Nilai borang kata laluan
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  // Mesej kata laluan
  const [pwMsg, setPwMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  // Status simpan kata laluan
  const [savingPw, setSavingPw] = useState(false);

  // Simpan profil
  async function saveProfile(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Kosongkan mesej
    setProfileMsg(null);
    // Mula simpan
    setSavingProfile(true);
    // Cuba simpan
    try {
      // Hantar ke backend
      const res = await apiFetch<{ user: PublicUser }>("/api/profile", { method: "PATCH", body: profile });
      // Kemas kini pengguna dalam context (sidebar turut berubah)
      setUser(res.user);
      // Mesej berjaya
      setProfileMsg({ type: "success", text: "Profil berjaya dikemas kini" });
    } catch (err) {
      // Mesej ralat
      setProfileMsg({ type: "error", text: err instanceof Error ? err.message : "Gagal simpan" });
    } finally {
      // Tamat simpan
      setSavingProfile(false);
    }
  }

  // Tukar kata laluan
  async function savePassword(e: FormEvent) {
    // Halang reload
    e.preventDefault();
    // Kosongkan mesej
    setPwMsg(null);
    // Semak pengesahan sama
    if (pw.next !== pw.confirm) {
      // Papar ralat
      setPwMsg({ type: "error", text: "Pengesahan kata laluan baharu tidak sama" });
      // Berhenti
      return;
    }
    // Mula simpan
    setSavingPw(true);
    // Cuba simpan
    try {
      // Hantar ke backend
      await apiFetch("/api/profile/password", { method: "POST", body: { currentPassword: pw.current, newPassword: pw.next } });
      // Kosongkan borang
      setPw({ current: "", next: "", confirm: "" });
      // Mesej berjaya
      setPwMsg({ type: "success", text: "Kata laluan berjaya ditukar" });
    } catch (err) {
      // Mesej ralat
      setPwMsg({ type: "error", text: err instanceof Error ? err.message : "Gagal tukar kata laluan" });
    } finally {
      // Tamat simpan
      setSavingPw(false);
    }
  }

  // Paparan
  return (
    <div className="space-y-4">
      {/* Tajuk */}
      <PageHeader title="Profil Saya" />

      {/* Kad maklumat ringkas */}
      <Card className="flex items-center gap-4">
        {/* Bulatan huruf pertama */}
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold-500 text-xl font-bold text-white">{user.name.charAt(0).toUpperCase()}</div>
        {/* Maklumat */}
        <div className="min-w-0">
          {/* Nama */}
          <p className="truncate text-lg font-bold">{user.name}</p>
          {/* Emel */}
          <p className="truncate text-sm text-stone-500">{user.email}</p>
          {/* Peranan & tarikh sertai */}
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge color={user.role === "ADMIN" ? "gold" : "gray"}>{user.role === "ADMIN" ? "Admin" : "Staff"}</Badge>
            <span className="text-xs text-stone-400">Sertai {formatDate(user.createdAt)}</span>
          </div>
        </div>
      </Card>

      {/* Dua kad sebelah-menyebelah di desktop */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* ===== BORANG KEMAS KINI PROFIL ===== */}
        <Card>
          {/* Tajuk */}
          <h2 className="mb-3 font-semibold">Maklumat Peribadi</h2>
          {/* Borang */}
          <form onSubmit={saveProfile} className="space-y-3">
            {/* Mesej */}
            {profileMsg && <Alert type={profileMsg.type}>{profileMsg.text}</Alert>}
            {/* Nama */}
            <div>
              <Label htmlFor="name">Nama Penuh</Label>
              <Input id="name" required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            {/* Emel (tidak boleh ubah) */}
            <div>
              <Label htmlFor="email">Emel</Label>
              <Input id="email" value={user.email} disabled className="opacity-60" />
            </div>
            {/* Telefon */}
            <div>
              <Label htmlFor="phone">No. Telefon</Label>
              <Input id="phone" type="tel" inputMode="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
            </div>
            {/* Outlet */}
            <div>
              <Label htmlFor="outlet">Outlet</Label>
              <Select id="outlet" required value={profile.outlet} onChange={(e) => setProfile({ ...profile, outlet: e.target.value })}>
                <option value="">— Pilih outlet —</option>
                {OUTLETS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </div>
            {/* Butang simpan */}
            <Button type="submit" loading={savingProfile} className="w-full">
              Simpan Profil
            </Button>
          </form>
        </Card>

        {/* ===== BORANG TUKAR KATA LALUAN ===== */}
        <Card>
          {/* Tajuk */}
          <h2 className="mb-3 font-semibold">Tukar Kata Laluan</h2>
          {/* Borang */}
          <form onSubmit={savePassword} className="space-y-3">
            {/* Mesej */}
            {pwMsg && <Alert type={pwMsg.type}>{pwMsg.text}</Alert>}
            {/* Kata laluan semasa */}
            <div>
              <Label htmlFor="current">Kata Laluan Semasa</Label>
              <Input id="current" type="password" autoComplete="current-password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            </div>
            {/* Kata laluan baharu */}
            <div>
              <Label htmlFor="next">Kata Laluan Baharu</Label>
              <Input id="next" type="password" autoComplete="new-password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              {/* Panduan */}
              <p className="mt-1 text-xs text-stone-400">Minimum 8 aksara, mesti ada huruf & nombor.</p>
            </div>
            {/* Sahkan */}
            <div>
              <Label htmlFor="confirm">Sahkan Kata Laluan Baharu</Label>
              <Input id="confirm" type="password" autoComplete="new-password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
            {/* Butang simpan */}
            <Button type="submit" loading={savingPw} className="w-full">
              Tukar Kata Laluan
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
