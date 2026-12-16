import { getAdminSession } from "@/lib/auth/dal";
import { obtenerJuntaAdmin, obtenerTextoSeccionAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import GestorAsociacion from "./GestorAsociacion";

interface AdminAsociacionPageProps {
  searchParams: Promise<{ nuevo?: string }>;
}

export default async function AdminAsociacionPage({ searchParams }: AdminAsociacionPageProps) {
  const [junta, presentacion, sesion, params] = await Promise.all([
    obtenerJuntaAdmin(),
    obtenerTextoSeccionAdmin("asociacion"),
    getAdminSession(),
    searchParams,
  ]);

  return (
    <GestorAsociacion
      juntaInicial={junta}
      presentacionInicial={presentacion}
      abrirNuevo={params.nuevo === "1"}
      esCoordinador={sesion?.rol === "COORDINADOR"}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
