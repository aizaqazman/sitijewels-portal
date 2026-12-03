// =====================================================================
// HALAMAN DAFTAR AKAUN STAFF (/register)
// Selepas daftar, akaun perlu diluluskan admin sebelum boleh login.
// =====================================================================

// Halaman ini berjalan di browser
"use client";

// Import hook React
import { useState, type FormEvent } from "react";
// Import Link
import Link from "next/link";
// Import ikon
import { CheckCircle2 } from "lucide-react";
// Import komponen UI
import { Alert, Button, Card, Input, Label, Select } from "@/components/ui";
// Import fungsi panggil API
import { apiFetch } from "@/lib/api-client";
// Import senarai outlet
import { OUTLETS } from "@/lib/constants";

// Komponen halaman daftar
export default function RegisterPage() {
  // Nilai semua medan borang dalam satu objek
  const [form, setForm] = useState({ name: "", email: "", phone: "", outlet: "", password: "", confirm: "" });
  // Mesej ralat
  const [error, setError] = useState<string | null>(null);
  // Status sedang hantar
  const [loading, setLoading] = useState(false);
  // Status pendaftaran berjaya
  const [done, setDone] = useState(false);

  // Fungsi bantu: kemas kini satu medan
  function update(field: keyof typeof form, value: string) {
    // Salin objek lama & tukar satu medan
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Fungsi bila borang dihantar
  async function handleSubmit(e: FormEvent) {
    // Halang reload halaman
    e.preventDefault();
    // Kosongkan ralat lama
    setError(null);
    // Semak kata laluan sama
    if (form.password !== form.confirm) {
      // Papar ralat
      setError("Pengesahan kata laluan tidak sama");
      // Berhenti
      return;
    }
    // Mula loading
    setLoading(true);
    // Cuba daftar
    try {
      // Hantar data ke backend (tanpa medan "confirm")
      await apiFetch("/api/auth/register", {
        method: "POST", // Kaedah POST
        body: { name: form.name, email: form.email, phone: form.phone, outlet: form.outlet, password: form.password }, // Data
      });
      // Tandakan berjaya
      setDone(true);
    } catch (err) {
      // Papar ralat
      setError(err instanceof Error ? err.message : "Gagal mendaftar");
    } finally {
      // Hentikan loading
      setLoading(false);
    }
  }

  // Paparan selepas berjaya daftar
  if (done) {
    // Pulangkan mesej berjaya
    return (
      <Card className="p-6 text-center">
        {/* Ikon tanda */}
        <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
        {/* Tajuk */}
        <h1 className="text-lg font-bold">Pendaftaran Berjaya</h1>
        {/* Penerangan */}
        <p className="mt-2 text-sm text-stone-500">Akaun anda sedang menunggu kelulusan admin. Anda boleh log masuk selepas diluluskan.</p>
        {/* Pautan ke login */}
        <Link href="/login" className="mt-5 inline-block font-semibold text-gold-600 hover:underline dark:text-gold-400">
          Kembali ke Log Masuk
        </Link>
      </Card>
    );
  }

  // Paparan borang daftar
  return (
    <Card className="p-6">
      {/* Tajuk */}
      <h1 className="text-lg font-bold">Daftar Akaun Staff</h1>
      {/* Subtajuk */}
      <p className="mb-5 text-sm text-stone-500">Isi maklumat anda. Admin akan luluskan akaun.</p>

      {/* Borang */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mesej ralat */}
        <Alert type="error">{error}</Alert>

        {/* Nama penuh */}
        <div>
          <Label htmlFor="name">Nama Penuh</Label>
          <Input id="name" autoComplete="name" required value={form.name} onChange={(e) => update("name", e.target.value)} />
        </div>

        {/* Emel */}
        <div>
          <Label htmlFor="email">Emel</Label>
          <Input id="email" type="email" inputMode="email" autoComplete="email" required value={form.email} onChange={(e) => update("email", e.target.value)} />
        </div>

        {/* No. telefon */}
        <div>
          <Label htmlFor="phone">No. Telefon</Label>
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="012-3456789" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>

        {/* Outlet */}
        <div>
          <Label htmlFor="outlet">Outlet</Label>
          <Select id="outlet" required value={form.outlet} onChange={(e) => update("outlet", e.target.value)}>
            {/* Pilihan kosong sebagai arahan */}
            <option value="">— Pilih outlet —</option>
            {/* Senarai outlet */}
            {OUTLETS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </Select>
        </div>

        {/* Kata laluan */}
        <div>
          <Label htmlFor="password">Kata Laluan</Label>
          <Input id="password" type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={(e) => update("password", e.target.value)} />
          {/* Panduan syarat kata laluan */}
          <p className="mt-1 text-xs text-stone-400">Minimum 8 aksara, mesti ada huruf & nombor.</p>
        </div>

        {/* Sahkan kata laluan */}
        <div>
          <Label htmlFor="confirm">Sahkan Kata Laluan</Label>
          <Input id="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={(e) => update("confirm", e.target.value)} />
        </div>

        {/* Butang hantar */}
        <Button type="submit" loading={loading} className="w-full">
          Daftar
        </Button>
      </form>

      {/* Pautan ke login */}
      <p className="mt-5 text-center text-sm text-stone-500">
        Sudah ada akaun?{" "}
        <Link href="/login" className="font-semibold text-gold-600 hover:underline dark:text-gold-400">
          Log masuk
        </Link>
      </p>
    </Card>
  );
}
