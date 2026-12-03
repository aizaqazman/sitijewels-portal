// =====================================================================
// LAYOUT PORTAL — semua halaman selepas login (dashboard, kalkulator, dll.)
// Semak pengguna dari database; jika tidak sah, log keluar automatik.
// =====================================================================

// Import jenis ReactNode untuk prop children
import type { ReactNode } from "react";
// Import fungsi redirect Next.js
import { redirect } from "next/navigation";
// Import fungsi dapatkan pengguna semasa
import { getCurrentUser } from "@/lib/auth";
// Import provider pengguna
import { UserProvider } from "@/components/UserContext";
// Import kerangka portal (sidebar dsb.)
import { PortalShell } from "@/components/PortalShell";

// Komponen layout (berjalan di server)
export default async function PortalLayout({ children }: { children: ReactNode }) {
  // Dapatkan pengguna yang login
  const user = await getCurrentUser();
  // Jika tiada / akaun digantung → padam cookie & ke halaman login
  if (!user) redirect("/api/auth/logout");
  // Bungkus halaman dengan provider & kerangka portal
  return (
    <UserProvider initialUser={user}>
      {/* Sidebar + header + nav bawah */}
      <PortalShell>{children}</PortalShell>
    </UserProvider>
  );
}
