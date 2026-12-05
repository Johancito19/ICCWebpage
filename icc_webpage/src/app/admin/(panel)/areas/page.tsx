import { getAdminSession } from "@/lib/auth/dal";
import { obtenerAliadosAdmin, obtenerAreasAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import GestorAreas from "./GestorAreas";

export default async function AdminAreasPage() {
  const [areas, aliados, sesion] = await Promise.all([
    obtenerAreasAdmin(),
    obtenerAliadosAdmin(),
    getAdminSession(),
  ]);

  return (
    <GestorAreas
      areasIniciales={areas}
      aliadosIniciales={aliados}
      esCoordinador={sesion?.rol === "COORDINADOR"}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
