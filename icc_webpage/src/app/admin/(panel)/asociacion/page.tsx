import { getAdminSession } from "@/lib/auth/dal";
import { obtenerJuntaAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import GestorAsociacion from "./GestorAsociacion";

interface AdminAsociacionPageProps {
  searchParams: Promise<{ nuevo?: string }>;
}

export default async function AdminAsociacionPage({ searchParams }: AdminAsociacionPageProps) {
  const [junta, sesion, params] = await Promise.all([
    obtenerJuntaAdmin(),
    getAdminSession(),
    searchParams,
  ]);

  return (
    <GestorAsociacion
      juntaInicial={junta}
      abrirNuevo={params.nuevo === "1"}
      esCoordinador={sesion?.rol === "COORDINADOR"}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
