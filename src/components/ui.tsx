// =====================================================================
// KOMPONEN UI ASAS (butang, kad, input, dll.) — gaya seragam seluruh portal
// =====================================================================

// Import jenis React
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
// Import ikon
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

// Fungsi bantu: gabung nama class & buang yang kosong
export function cn(...classes: (string | false | null | undefined)[]): string {
  // Tapis nilai kosong & sambung dengan ruang
  return classes.filter(Boolean).join(" ");
}

// ------------------------------- KAD -------------------------------
// Kotak putih/gelap untuk kumpulkan kandungan
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  // Pulangkan div dengan gaya kad
  return (
    <div className={cn("rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900", className)}>
      {/* Isi kad */}
      {children}
    </div>
  );
}

// ---------------------------- TAJUK HALAMAN ----------------------------
// Tajuk besar di atas setiap halaman
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  // Pulangkan bahagian tajuk
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      {/* Kumpulan tajuk & subtajuk */}
      <div>
        {/* Tajuk */}
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
        {/* Subtajuk (jika ada) */}
        {subtitle && <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>}
      </div>
      {/* Butang tindakan di kanan (jika ada) */}
      {action}
    </div>
  );
}

// ------------------------------- BUTANG -------------------------------
// Jenis gaya butang
type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

// Gaya bagi setiap jenis butang
const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-gold-500 text-white hover:bg-gold-600 active:bg-gold-700", // Butang emas utama
  secondary: "border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-stone-100 dark:hover:bg-neutral-700", // Butang biasa
  danger: "bg-red-600 text-white hover:bg-red-700", // Butang bahaya (padam)
  ghost: "text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-neutral-800", // Butang tanpa latar
};

// Komponen butang
export function Button({
  variant = "primary", // Default butang emas
  loading = false, // Papar spinner jika sedang proses
  className, // Class tambahan
  children, // Teks butang
  disabled, // Lumpuhkan butang
  ...props // Prop lain (onClick, type, dsb.)
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; loading?: boolean }) {
  // Pulangkan elemen butang
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60", // Gaya asas (tinggi 44px mesra jari)
        buttonStyles[variant], // Gaya ikut jenis
        className, // Class tambahan
      )}
      disabled={disabled || loading} // Lumpuh semasa loading
      {...props} // Sambung prop lain
    >
      {/* Spinner semasa loading */}
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {/* Teks butang */}
      {children}
    </button>
  );
}

// ------------------------------- LABEL -------------------------------
// Label untuk medan borang
export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  // Pulangkan elemen label
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-stone-700 dark:text-stone-300">
      {/* Teks label */}
      {children}
    </label>
  );
}

// Gaya asas untuk input, select & textarea
const fieldClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base outline-none transition placeholder:text-stone-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30 dark:border-neutral-700 dark:bg-neutral-800 dark:text-stone-100";

// ------------------------------- INPUT -------------------------------
// Kotak input teks / nombor / emel
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  // text-base (16px) supaya iPhone tidak zoom automatik
  return <input className={cn(fieldClass, className)} {...props} />;
}

// ------------------------------- SELECT -------------------------------
// Kotak pilihan dropdown
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  // Pulangkan elemen select
  return (
    <select className={cn(fieldClass, className)} {...props}>
      {/* Senarai pilihan */}
      {children}
    </select>
  );
}

// ------------------------------ TEXTAREA ------------------------------
// Kotak teks panjang
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  // Pulangkan elemen textarea
  return <textarea className={cn(fieldClass, "min-h-28", className)} {...props} />;
}

// ------------------------------- BADGE -------------------------------
// Warna badge
type BadgeColor = "gold" | "green" | "red" | "gray" | "blue" | "orange";

// Gaya setiap warna badge
const badgeStyles: Record<BadgeColor, string> = {
  gold: "bg-gold-100 text-gold-800 dark:bg-gold-900/50 dark:text-gold-200", // Emas
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300", // Hijau
  red: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300", // Merah
  gray: "bg-stone-100 text-stone-700 dark:bg-neutral-800 dark:text-stone-300", // Kelabu
  blue: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300", // Biru
  orange: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300", // Oren
};

// Label kecil berwarna
export function Badge({ children, color = "gray" }: { children: ReactNode; color?: BadgeColor }) {
  // Pulangkan span badge
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", badgeStyles[color])}>{children}</span>;
}

// ------------------------------- ALERT -------------------------------
// Kotak mesej berjaya / ralat
export function Alert({ type, children }: { type: "error" | "success"; children: ReactNode }) {
  // Jika tiada mesej, jangan papar apa-apa
  if (!children) return null;
  // Pulangkan kotak mesej
  return (
    <div
      role="alert" // Untuk pembaca skrin
      className={cn(
        "flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm", // Gaya asas
        type === "error" ? "bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300", // Warna ikut jenis
      )}
    >
      {/* Ikon ikut jenis mesej */}
      {type === "error" ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
      {/* Teks mesej */}
      <div>{children}</div>
    </div>
  );
}

// ------------------------------ SPINNER ------------------------------
// Paparan "sedang memuat"
export function Loading({ text = "Memuatkan..." }: { text?: string }) {
  // Pulangkan spinner di tengah
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-stone-500">
      {/* Ikon berpusing */}
      <Loader2 className="h-5 w-5 animate-spin text-gold-500" />
      {/* Teks */}
      {text}
    </div>
  );
}

// ---------------------------- TIADA DATA ----------------------------
// Paparan bila senarai kosong
export function EmptyState({ title, description }: { title: string; description?: string }) {
  // Pulangkan kotak kosong
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 px-4 py-10 text-center dark:border-neutral-700">
      {/* Tajuk */}
      <p className="font-semibold">{title}</p>
      {/* Penerangan */}
      {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
    </div>
  );
}

// ------------------------------ TAB / CHIP ------------------------------
// Butang pilihan berbentuk "pil" (contoh: EPP / BNPL, 6 / 12 bulan)
export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  // Pulangkan butang chip
  return (
    <button
      type="button" // Bukan butang submit
      onClick={onClick} // Tindakan bila ditekan
      className={cn(
        "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition", // Gaya asas (tidak dipotong ke baris baharu)
        active
          ? "border-gold-500 bg-gold-500 text-white" // Gaya bila dipilih
          : "border-stone-300 bg-white text-stone-700 hover:border-gold-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-stone-200", // Gaya biasa
      )}
    >
      {/* Teks chip */}
      {children}
    </button>
  );
}
