import type { MetadataRoute } from "next";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { urlAbsoluta } from "@/lib/seo";

export const dynamic = "force-static";

type TablaConFecha =
  | "contenido_hero"
  | "noticias"
  | "areas"
  | "docentes"
  | "junta_aeicc";

async function ultimaModificacionTabla(
  tabla: TablaConFecha,
  respaldo: Date
): Promise<Date> {
  if (!supabaseConfigurado()) return respaldo;
  try {
    const db = createSupabasePublicClient();
    const { data, error } = await db
      .from(tabla)
      .select("updated_at")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data?.updated_at) return respaldo;
    const fecha = new Date(data.updated_at);
    return Number.isNaN(fecha.getTime()) ? respaldo : fecha;
  } catch {
    return respaldo;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ahora = new Date();

  const [modHome, modNoticias, modAreas, modDocentes, modJunta] =
    await Promise.all([
      ultimaModificacionTabla("contenido_hero", ahora),
      ultimaModificacionTabla("noticias", ahora),
      ultimaModificacionTabla("areas", ahora),
      ultimaModificacionTabla("docentes", ahora),
      ultimaModificacionTabla("junta_aeicc", ahora),
    ]);

  const fechaHome =
    modNoticias.getTime() > modHome.getTime() ? modNoticias : modHome;

  return [
    {
      url: urlAbsoluta("/"),
      lastModified: fechaHome,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: urlAbsoluta("/academico"),
      lastModified: modAreas,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: urlAbsoluta("/nosotros"),
      lastModified: modHome,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: urlAbsoluta("/docentes"),
      lastModified: modDocentes,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: urlAbsoluta("/asociacion"),
      lastModified: modJunta,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
