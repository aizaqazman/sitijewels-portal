// =====================================================================
// HALAMAN LOG MASUK (/login)
// =====================================================================

// Halaman ini berjalan di browser (ada borang interaktif)
"use client";

// Import hook React
import { Suspense, useState, type FormEvent } from "react";
// Import Link
import Link from "next/link";
// Import hook baca parameter URL
import { useSearchParams } from "next/navigation";
// Import ikon mata (papar / sorok kata laluan)
import { Eye, EyeOff } from "lucide-react";
// Import komponen UI
import { Alert, Button, Card, Input, Label } from "@/components/ui";
// Import fungsi panggil API
import { apiFetch } from "@/lib/api-client";

// Halaman login (dibungkus Suspense kerana guna useSearchParams)
export default function LoginPage() {
  // Pulangkan borang dalam Suspense
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

// Borang login
function LoginForm() {
  // Baca parameter URL (?next=..., ?reason=...)
  const searchParams = useSearchParams();
  // Nilai emel
  const [email, setEmail] = useState("");
  // Nilai kata laluan
  const [password, setPassword] = useState("");
  // Papar / sorok kata laluan
  const [showPassword, setShowPassword] = useState(false);
  // Mesej ralat
  const [error, setError] = useState<string | null>(null);
  // Status sedang hantar
  const [loading, setLoading] = useState(false);
  // Mesej bila sesi tamat
  const expired = searchParams.get("reason") === "expired";

  // Fungsi bila borang dihantar
  async function handleSubmit(e: FormEvent) {
    // Halang reload halaman
    e.preventDefault();
    // Kosongkan ralat lama
    setError(null);
    // Mula loading
    setLoading(true);
    // Cuba login
    try {
      // Hantar emel & kata laluan ke backend
      await apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
      // Halaman asal (jika ada) — hanya laluan dalaman untuk keselamatan
      const next = searchParams.get("next");
      // Pergi ke halaman asal atau dashboard (reload penuh supaya cookie dibaca)
      window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    } catch (err) {
      // Papar mesej ralat
      setError(err instanceof Error ? err.message : "Gagal log masuk");
      // Hentikan loading
      setLoading(false);
    }
  }

  // Paparan borang
  return (
    <Card className="p-6">
      {/* Tajuk */}
      <h1 className="text-lg font-bold">Log Masuk</h1>
      {/* Subtajuk */}
      <p className="mb-5 text-sm text-stone-500">Selamat datang ke portal staff</p>

      {/* Borang */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mesej sesi tamat */}
        {expired && !error && <Alert type="error">Sesi anda telah tamat. Sila log masuk semula.</Alert>}
        {/* Mesej ralat */}
        <Alert type="error">{error}</Alert>

        {/* Medan emel */}
        <div>
          <Label htmlFor="email">Emel</Label>
          <Input id="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@contoh.com" />
        </div>

        {/* Medan kata laluan */}
        <div>
          <Label htmlFor="password">Kata Laluan</Label>
          {/* Bekas relatif untuk butang mata */}
          <div className="relative">
            <Input
              id="password" // ID medan
              type={showPassword ? "text" : "password"} // Papar / sorok
              autoComplete="current-password" // Bantu pengurus kata laluan telefon
              required // Wajib
              value={password} // Nilai
              onChange={(e) => setPassword(e.target.value)} // Kemas kini nilai
              className="pr-11" // Ruang untuk ikon mata
            />
            {/* Butang papar / sorok kata laluan */}
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute inset-y-0 right-0 px-3 text-stone-400" aria-label="Papar kata laluan">
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Butang hantar */}
        <Button type="submit" loading={loading} className="w-full">
          Log Masuk
        </Button>
      </form>

      {/* Pautan ke halaman daftar */}
      <p className="mt-5 text-center text-sm text-stone-500">
        Belum ada akaun?{" "}
        <Link href="/register" className="font-semibold text-gold-600 hover:underline dark:text-gold-400">
          Daftar di sini
        </Link>
      </p>
      {/* Nota lupa kata laluan */}
      <p className="mt-2 text-center text-xs text-stone-400">Lupa kata laluan? Sila hubungi admin untuk reset.</p>
    </Card>
  );
}
