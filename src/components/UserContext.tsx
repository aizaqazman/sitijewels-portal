// =====================================================================
// USER CONTEXT — kongsi maklumat pengguna yang login ke semua halaman portal
// =====================================================================

// Komponen ini berjalan di browser
"use client";

// Import fungsi React
import { createContext, useContext, useState, type ReactNode } from "react";
// Import jenis pengguna
import type { PublicUser } from "@/lib/types";

// Bentuk nilai yang dikongsi
type UserContextValue = {
  user: PublicUser; // Pengguna semasa
  setUser: (user: PublicUser) => void; // Fungsi kemas kini (contoh selepas edit profil)
};

// Cipta context (mula-mula kosong)
const UserContext = createContext<UserContextValue | null>(null);

// Provider: bungkus portal supaya semua halaman boleh baca pengguna
export function UserProvider({ initialUser, children }: { initialUser: PublicUser; children: ReactNode }) {
  // Simpan pengguna dalam state supaya boleh dikemas kini
  const [user, setUser] = useState<PublicUser>(initialUser);
  // Kongsi nilai kepada komponen anak
  return <UserContext value={{ user, setUser }}>{children}</UserContext>;
}

// Hook: guna dalam mana-mana halaman untuk dapatkan pengguna semasa
export function useUser(): UserContextValue {
  // Baca context
  const value = useContext(UserContext);
  // Jika diguna di luar provider, beri ralat jelas
  if (!value) throw new Error("useUser mesti digunakan dalam UserProvider");
  // Pulangkan nilai
  return value;
}
