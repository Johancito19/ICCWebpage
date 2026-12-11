import { requireCoordinador } from "@/lib/auth/dal";

export default async function UsuariosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireCoordinador();
  return children;
}
