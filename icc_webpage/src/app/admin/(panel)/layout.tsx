import type { Metadata } from "next";
import AdminShellClient from "@/components/admin/AdminShellClient";
import { requireAdminSession } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Panel Administrativo · ICC UNICAH",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defensa en profundidad: verifica criptográficamente la cookie HttpOnly en servidor
  // incluso si el proxy de red fuera omitido.
  await requireAdminSession();

  return <AdminShellClient>{children}</AdminShellClient>;
}
