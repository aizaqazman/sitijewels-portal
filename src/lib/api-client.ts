// =====================================================================
// API CLIENT (FRONTEND) — cara standard frontend panggil backend
// =====================================================================

// Fail ini digunakan dalam komponen client (browser)
"use client";

// Import hook React
import { useCallback, useEffect, useState } from "react";

// Kelas ralat khas yang menyimpan kod status HTTP
export class ApiError extends Error {
  // Kod status (contoh 400, 401, 500)
  status: number;
  // Constructor: simpan mesej & status
  constructor(message: string, status: number) {
    // Panggil constructor Error asal
    super(message);
    // Simpan status
    this.status = status;
  }
}

// Pilihan untuk apiFetch
type FetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"; // Kaedah HTTP
  body?: unknown; // Data untuk dihantar (akan ditukar ke JSON)
};

// Panggil API backend & pulangkan "data" (atau lempar ApiError)
export async function apiFetch<T>(url: string, options: FetchOptions = {}): Promise<T> {
  // Hantar request ke server
  const res = await fetch(url, {
    method: options.method ?? "GET", // Default GET
    headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined, // Header JSON jika ada body
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined, // Tukar body ke JSON
    cache: "no-store", // Sentiasa ambil data terkini
  });
  // Cuba baca respons JSON
  const json = (await res.json().catch(() => null)) as { ok: boolean; data?: T; error?: string } | null;
  // Sesi tamat (bukan dari halaman login) → log keluar automatik
  if (res.status === 401 && !url.startsWith("/api/auth/login")) {
    // Bawa ke laluan logout yang akan redirect ke /login
    window.location.href = "/api/auth/logout";
  }
  // Jika gagal, lempar ralat dengan mesej dari server
  if (!res.ok || !json?.ok) throw new ApiError(json?.error ?? "Ralat rangkaian. Sila cuba lagi.", res.status);
  // Pulangkan data
  return json.data as T;
}

// Hook untuk ambil data apabila komponen dibuka (dengan loading & error)
export function useApi<T>(url: string | null) {
  // Simpan data
  const [data, setData] = useState<T | null>(null);
  // Simpan mesej ralat
  const [error, setError] = useState<string | null>(null);
  // Status sedang memuat
  const [loading, setLoading] = useState<boolean>(url !== null);

  // Fungsi untuk ambil (atau ambil semula) data
  const reload = useCallback(async () => {
    // Jika tiada URL, jangan buat apa-apa
    if (!url) return;
    // Mula memuat
    setLoading(true);
    // Kosongkan ralat lama
    setError(null);
    // Cuba ambil data
    try {
      // Panggil API
      setData(await apiFetch<T>(url));
    } catch (err) {
      // Simpan mesej ralat
      setError(err instanceof Error ? err.message : "Ralat tidak diketahui");
    } finally {
      // Tamat memuat
      setLoading(false);
    }
  }, [url]);

  // Ambil data bila komponen dibuka atau URL berubah
  useEffect(() => {
    // Jalankan reload (abaikan Promise)
    void reload();
  }, [reload]);

  // Pulangkan semua nilai untuk digunakan komponen
  return { data, error, loading, reload, setData };
}
