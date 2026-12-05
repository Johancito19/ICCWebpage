import { requireCoordinador } from "@/lib/auth/dal";
import { obtenerUsuariosAdmin } from "@/lib/data/admin";
import GestorUsuarios from "./GestorUsuarios";

export default async function UsuariosPage() {
  const [sesion, usuarios] = await Promise.all([requireCoordinador(), obtenerUsuariosAdmin()]);

  const miId = sesion.origen === "supabase" ? sesion.sub : (usuarios[0]?.id ?? "");

  return <GestorUsuarios usuariosIniciales={usuarios} miId={miId} />;
}
