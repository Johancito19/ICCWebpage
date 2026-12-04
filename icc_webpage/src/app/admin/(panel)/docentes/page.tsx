import { getAdminSession } from "@/lib/auth/dal";
import { obtenerDocentesAdmin, obtenerPlanEstudiosAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import GestorDocentes from "./GestorDocentes";

interface AdminDocentesPageProps {
  searchParams: Promise<{ nuevo?: string }>;
}

export default async function AdminDocentesPage({ searchParams }: AdminDocentesPageProps) {
  const [docentes, plan, sesion, params] = await Promise.all([
    obtenerDocentesAdmin(),
    obtenerPlanEstudiosAdmin(),
    getAdminSession(),
    searchParams,
  ]);

  return (
    <GestorDocentes
      docentesIniciales={docentes}
      planInicial={plan}
      abrirNuevo={params.nuevo === "1"}
      esCoordinador={sesion?.rol === "COORDINADOR"}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
