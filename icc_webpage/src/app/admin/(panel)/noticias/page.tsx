import { getAdminSession } from "@/lib/auth/dal";
import { hoyHondurasIso, obtenerEventosAdmin, obtenerNoticiasAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import GestorNoticias from "./GestorNoticias";

export default async function AdminNoticiasPage() {
  const [noticias, eventos, sesion] = await Promise.all([
    obtenerNoticiasAdmin(),
    obtenerEventosAdmin(),
    getAdminSession(),
  ]);

  return (
    <GestorNoticias
      noticiasIniciales={noticias}
      eventosIniciales={eventos}
      esCoordinador={sesion?.rol === "COORDINADOR"}
      supabaseActivo={supabaseConfigurado()}
      hoy={hoyHondurasIso()}
    />
  );
}
