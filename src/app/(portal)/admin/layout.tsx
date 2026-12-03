// =====================================================================
// LAYOUT ADMIN — halang staff biasa daripada membuka halaman /admin/*
// =====================================================================

// Import jenis ReactNode untuk prop children
import type { ReactNode } from "react";
// Import fungsi redirect
import { redirect } from "next/navigation";
// Import fungsi dapatkan pengguna semasa
import { getCurrentUser } from "@/lib/auth";

// Komponen layout admin (server)
export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Dapatkan pengguna
  const user = await getCurrentUser();
  // Jika bukan admin, hantar ke dashboard
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  // Papar halaman admin
  return <>{children}</>;
}
