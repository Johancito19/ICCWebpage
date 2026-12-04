import { requireCoordinador } from "@/lib/auth/dal";

/** Solo el Coordinador puede administrar usuarios y accesos. */
export default async function UsuariosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireCoordinador();
  return children;
}
