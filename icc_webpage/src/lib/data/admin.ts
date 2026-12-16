import "server-only";
import {
  CIFRAS_EDITOR_INICIAL,
  FOTO_PORTADA_INICIAL,
  HERO_EDITOR_INICIAL,
  JUNTA_AEICC_ADMIN,
  METRICAS_DASHBOARD,
  PERFILES_DOCENTES_ADMIN,
  PLAN_ESTUDIOS_VIGENTE,
  TEXTOS_SECCION_INICIALES,
  type ClaveSeccionTexto,
  type TextoSeccion,
  type DatosCifrasEditor,
  type DatosFotografiaPortada,
  type DatosHeroEditor,
  type DocumentoPlanEstudios,
  type MetricaDashboard,
  type MiembroJuntaAdmin,
  type PerfilDocenteAdmin,
} from "@/data/admin-base";
import {
  ALIADOS_ADMIN_INICIALES,
  AREAS_ADMIN_INICIALES,
  EVENTOS_ADMIN,
  NOTICIAS_ADMIN,
  USUARIOS_ADMIN_INICIALES,
  type AliadoAdmin,
  type AreaAdmin,
  type EventoAdmin,
  type NoticiaAdmin,
} from "@/data/admin-modulos";
import { requireAdminSession, requireCoordinador } from "@/lib/auth/dal";
import { momentoEliminacionEvento } from "@/lib/eventos";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  aliadoDesdeDb,
  areaDesdeDb,
  cifrasDesdeDb,
  docenteDesdeDb,
  eventoDesdeDb,
  heroDesdeDb,
  miembroJuntaDesdeDb,
  noticiaDesdeDb,
  usuarioDesdeDb,
  type UsuarioPanel,
} from "./mapeos";

async function leer<T>(respaldo: T, consulta: () => Promise<T>): Promise<T> {
  await requireAdminSession();
  if (!supabaseConfigurado()) return respaldo;
  return consulta();
}

export async function obtenerHeroAdmin(): Promise<DatosHeroEditor> {
  return leer(HERO_EDITOR_INICIAL, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("contenido_hero")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return HERO_EDITOR_INICIAL;
    const hero = heroDesdeDb(data);
    if (hero.botonPrimario.trim().toLowerCase() === "únete ahora") {
      return {
        ...hero,
        botonPrimario: HERO_EDITOR_INICIAL.botonPrimario,
        botonSecundario: HERO_EDITOR_INICIAL.botonSecundario,
      };
    }
    return hero;
  });
}

export async function obtenerFotoHeroAdmin(): Promise<DatosFotografiaPortada> {
  return leer(FOTO_PORTADA_INICIAL, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("contenido_hero")
      .select("imagen_url, imagen_alt")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return FOTO_PORTADA_INICIAL;
    return {
      nombreArchivo: data.imagen_url
        ? decodeURIComponent(data.imagen_url.split("/").pop() ?? "")
        : FOTO_PORTADA_INICIAL.nombreArchivo,
      dimensiones: FOTO_PORTADA_INICIAL.dimensiones,
      textoAlternativo: data.imagen_alt ?? FOTO_PORTADA_INICIAL.textoAlternativo,
    };
  });
}

export async function obtenerTextoSeccionAdmin(clave: ClaveSeccionTexto): Promise<TextoSeccion> {
  const respaldo = TEXTOS_SECCION_INICIALES[clave];
  return leer(respaldo, async () => {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("secciones_texto")
        .select("titulo, subtitulo, descripcion")
        .eq("id", clave)
        .maybeSingle();
      if (error) throw error;
      return data ?? respaldo;
    } catch (error) {
      console.error(`[datos] texto ${clave}: usando texto por defecto.`, error);
      return respaldo;
    }
  });
}

export async function obtenerCifrasAdmin(): Promise<DatosCifrasEditor> {
  return leer(CIFRAS_EDITOR_INICIAL, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("indicadores").select("*").order("orden");
    if (error) throw error;
    return cifrasDesdeDb(data ?? []);
  });
}

export async function obtenerNoticiasAdmin(): Promise<NoticiaAdmin[]> {
  return leer(NOTICIAS_ADMIN, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("noticias")
      .select("*")
      .order("fecha_publicacion", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(noticiaDesdeDb);
  });
}

export function hoyHondurasIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Tegucigalpa" }).format(
    new Date()
  );
}

async function eliminarEventosVencidos(): Promise<void> {
  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("eventos")
      .select("id, fecha, hora")
      .eq("estado", "publicado")
      .lt("fecha", hoyHondurasIso());
    if (error) throw error;

    const ahora = Date.now();
    const vencidos = (data ?? [])
      .filter((e) => {
        const limite = momentoEliminacionEvento(e.fecha, e.hora ? e.hora.slice(0, 5) : "");
        return limite !== null && limite.getTime() <= ahora;
      })
      .map((e) => e.id);
    if (vencidos.length === 0) return;

    const { error: errorBorrado } = await admin.from("eventos").delete().in("id", vencidos);
    if (errorBorrado) throw errorBorrado;
  } catch (error) {
    console.error("[eventos] No se pudieron eliminar los eventos finalizados.", error);
  }
}

export async function obtenerEventosAdmin(): Promise<EventoAdmin[]> {
  return leer(EVENTOS_ADMIN, async () => {
    await eliminarEventosVencidos();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("eventos").select("*").order("fecha");
    if (error) throw error;
    return (data ?? []).map(eventoDesdeDb);
  });
}

export async function obtenerAreasAdmin(): Promise<AreaAdmin[]> {
  return leer(AREAS_ADMIN_INICIALES, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("areas")
      .select("*")
      .order("tamano")
      .order("orden");
    if (error) throw error;
    return (data ?? []).map(areaDesdeDb);
  });
}

export async function obtenerAliadosAdmin(): Promise<AliadoAdmin[]> {
  return leer(ALIADOS_ADMIN_INICIALES, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("aliados").select("*").order("orden");
    if (error) throw error;
    return (data ?? []).map(aliadoDesdeDb);
  });
}

export async function obtenerDocentesAdmin(): Promise<PerfilDocenteAdmin[]> {
  return leer(PERFILES_DOCENTES_ADMIN, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("docentes")
      .select("*")
      .order("es_coordinacion", { ascending: false })
      .order("orden");
    if (error) throw error;
    return (data ?? []).map(docenteDesdeDb);
  });
}

export async function obtenerPlanEstudiosAdmin(): Promise<DocumentoPlanEstudios> {
  return leer(PLAN_ESTUDIOS_VIGENTE, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("documentos")
      .select("etiqueta, nombre_archivo, detalle")
      .eq("clave", "plan_estudios")
      .maybeSingle();
    if (error) throw error;
    if (!data) return PLAN_ESTUDIOS_VIGENTE;
    return {
      etiqueta: data.etiqueta,
      nombreArchivo: data.nombre_archivo,
      detalle: data.detalle ?? "",
    };
  });
}

export async function obtenerJuntaAdmin(): Promise<MiembroJuntaAdmin[]> {
  return leer(JUNTA_AEICC_ADMIN, async () => {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("junta_aeicc").select("*").order("orden");
    if (error) throw error;
    return (data ?? []).map(miembroJuntaDesdeDb);
  });
}

export interface ResumenAdmin {
  metricas: MetricaDashboard[];
  actualizaciones: Partial<Record<string, string>>;
}

const FORMATO_FECHA_CORTA = new Intl.DateTimeFormat("es-HN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Tegucigalpa",
});

export async function obtenerResumenAdmin(): Promise<ResumenAdmin> {
  return leer<ResumenAdmin>({ metricas: METRICAS_DASHBOARD, actualizaciones: {} }, async () => {
    const supabase = await createSupabaseServerClient();
    const hoy = hoyHondurasIso();

    const ultima = async (
      tabla: "contenido_hero" | "indicadores" | "areas" | "noticias" | "eventos" | "aliados" | "junta_aeicc"
    ) => {
      const { data } = await supabase
        .from(tabla)
        .select("updated_at")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data?.updated_at ?? null;
    };

    const [estudiantes, docentes, eventos, ...fechas] = await Promise.all([
      supabase.from("indicadores").select("valor, sufijo").eq("clave", "estudiantes").maybeSingle(),
      supabase.from("docentes").select("id", { count: "exact", head: true }).eq("estado", "publicado"),
      supabase
        .from("eventos")
        .select("id", { count: "exact", head: true })
        .eq("estado", "publicado")
        .gte("fecha", hoy),
      ultima("contenido_hero"),
      ultima("indicadores"),
      ultima("areas"),
      ultima("noticias"),
      ultima("eventos"),
      ultima("aliados"),
      ultima("junta_aeicc"),
    ]);

    const [hero, cifras, areas, noticias, eventosFecha, aliados, junta] = fechas;
    const formatear = (iso: string | null) => (iso ? FORMATO_FECHA_CORTA.format(new Date(iso)) : undefined);
    const masReciente = (a: string | null, b: string | null) => (!a ? b : !b ? a : a > b ? a : b);
    const totalEventos = eventos.count ?? 0;

    return {
      metricas: [
        {
          id: "estudiantes",
          valor: estudiantes.data ? `${estudiantes.data.valor}${estudiantes.data.sufijo}` : "—",
          etiqueta: "Estudiantes registrados",
          detalle: "Cifra publicada en Home ICC",
        },
        {
          id: "docentes",
          valor: String(docentes.count ?? 0),
          etiqueta: "Docentes publicados",
          detalle: "Perfiles visibles en la página Docentes",
        },
        {
          id: "eventos",
          valor: String(totalEventos),
          etiqueta: "Próximos eventos",
          detalle: `${Math.min(totalEventos, 3)} en agenda destacada de Home`,
        },
      ],
      actualizaciones: {
        hero: formatear(hero),
        cifras: formatear(cifras),
        areas: formatear(areas),
        noticias: formatear(masReciente(noticias, eventosFecha)),
        vinculacion: formatear(aliados),
        asociacion: formatear(junta),
      },
    };
  });
}

export async function obtenerUsuariosAdmin(): Promise<UsuarioPanel[]> {
  await requireCoordinador();
  if (!supabaseConfigurado()) {
    return USUARIOS_ADMIN_INICIALES;
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("perfiles")
    .select("*")
    .order("rol")
    .order("nombre");
  if (error) throw error;
  return (data ?? []).map(usuarioDesdeDb);
}
