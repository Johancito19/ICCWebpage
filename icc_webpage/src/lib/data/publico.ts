import "server-only";
import { cache } from "react";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { inicialesNombre } from "@/lib/imagenes";
import { HERO_EDITOR_INICIAL } from "@/data/admin-base";
import {
  areasEspecializacion,
  indicadoresIcc,
  noticiaDestacada,
  noticiasBreves,
  proximosEventos,
} from "@/data/publico";
import {
  areasLaboratoriosDetalle,
  claustroDocentes,
  coordinacionAcademica,
  datosGeneralesCarrera,
  documentoPlanEstudios,
  juntaDirectivaAeicc,
  principiosInstitucionales,
  type AreaLaboratorioDetalle,
  type CoordinacionAcademica,
  type DatoCarrera,
  type MiembroJuntaAeicc,
  type PerfilDocentePublico,
  type PrincipioInstitucional,
} from "@/data/interiores";

/*
 * Capa de lectura del sitio público.
 *
 * Cada función lee de Supabase (solo lo publicado, por RLS). Si Supabase no
 * está configurado o la consulta falla, devuelve el contenido estático de
 * src/data para que el sitio nunca se quede en blanco.
 */

async function conRespaldo<T>(
  nombre: string,
  respaldo: T,
  consulta: () => Promise<T | null>
): Promise<T> {
  if (!supabaseConfigurado()) return respaldo;
  try {
    const resultado = await consulta();
    return resultado ?? respaldo;
  } catch (error) {
    console.error(`[datos] ${nombre}: usando contenido estático.`, error);
    return respaldo;
  }
}

function db() {
  return createSupabasePublicClient();
}

/** "2026-11-24" → "24/11/2026" */
function formatearFecha(fechaIso: string): string {
  const [anio, mes, dia] = fechaIso.split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : fechaIso;
}

function hoyIso(): string {
  // Fecha local de Honduras (UTC-6) para decidir qué eventos son próximos.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Tegucigalpa" }).format(
    new Date()
  );
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

export interface HeroPublicoDatos {
  antetitulo: string;
  titular: string;
  subtitulo: string;
  botonPrimario: string;
  botonPrimarioHref: string;
  botonSecundario: string;
  botonSecundarioHref: string;
  /** Foto subida desde el panel; null = la imagen del diseño (CSS). */
  imagenUrl: string | null;
}

const HERO_ESTATICO: HeroPublicoDatos = {
  antetitulo: HERO_EDITOR_INICIAL.antetitulo,
  titular: HERO_EDITOR_INICIAL.titular,
  subtitulo: HERO_EDITOR_INICIAL.subtitulo,
  botonPrimario: HERO_EDITOR_INICIAL.botonPrimario,
  botonPrimarioHref: "/academico",
  botonSecundario: HERO_EDITOR_INICIAL.botonSecundario,
  botonSecundarioHref: "/nosotros",
  imagenUrl: null,
};

export const obtenerHero = cache(() =>
  conRespaldo("hero", HERO_ESTATICO, async () => {
    const { data, error } = await db()
      .from("contenido_hero")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      antetitulo: data.antetitulo,
      titular: data.titular,
      subtitulo: data.subtitulo,
      botonPrimario: data.boton_primario,
      botonPrimarioHref: data.boton_primario_href,
      botonSecundario: data.boton_secundario,
      botonSecundarioHref: data.boton_secundario_href,
      imagenUrl: data.imagen_url,
    };
  })
);

export interface IndicadorPublico {
  nombre: string;
  valor: string;
}

export const obtenerIndicadores = cache(() =>
  conRespaldo<IndicadorPublico[]>("indicadores", indicadoresIcc, async () => {
    const { data, error } = await db()
      .from("indicadores")
      .select("nombre, valor, sufijo")
      .order("orden");
    if (error) throw error;
    if (!data || data.length === 0) return null;
    return data.map((i) => ({ nombre: i.nombre, valor: `${i.valor}${i.sufijo}` }));
  })
);

export interface AreaHome {
  id: string;
  /** Ancla de la tarjeta en /academico ("area-software"). */
  ancla: string;
  titulo: string;
  pie: string;
  alt: string;
  imagen: string;
  ancho: number;
  alto: number;
  anchoTablet: number;
}

// Tamaños del diseño: la primera tarjeta es grande, las demás pequeñas.
const DIMENSIONES_AREA = [
  { ancho: 588, alto: 416, anchoTablet: 704 },
  { ancho: 282, alto: 320, anchoTablet: 340 },
] as const;

function dimensionesArea(indice: number) {
  return DIMENSIONES_AREA[indice === 0 ? 0 : 1];
}

const AREAS_HOME_ESTATICAS: AreaHome[] = areasEspecializacion.map((a, i) => ({
  id: a.archivo,
  ancla: a.archivo,
  titulo: a.titulo,
  pie: a.pie,
  alt: a.alt,
  imagen: `/img/publico/${a.archivo}.webp`,
  ...dimensionesArea(i),
}));

export const obtenerAreasHome = cache(() =>
  conRespaldo("areas (home)", AREAS_HOME_ESTATICAS, async () => {
    const { data, error } = await db()
      .from("areas")
      .select("id, slug, titulo, pie_foto, imagen_url, imagen_alt, tamano, orden")
      .eq("estado", "publicado")
      .order("tamano") // 'principal' primero
      .order("orden");
    if (error) throw error;
    return (data ?? []).map((a, i) => ({
      id: a.id,
      ancla: `area-${a.slug}`,
      titulo: a.titulo,
      pie: a.pie_foto ?? "",
      alt: a.imagen_alt ?? "",
      imagen: a.imagen_url ?? AREAS_HOME_ESTATICAS[i]?.imagen ?? "/img/publico/area-software.webp",
      ...dimensionesArea(i),
    }));
  })
);

export interface NoticiaPublica {
  id: string;
  titulo: string;
  resumen: string;
  alt: string;
  imagen: string;
  ancho: number;
  alto: number;
  anchoTablet: number;
  altoMovil: number;
}

export interface EventoPublico {
  id: string;
  titulo: string;
  fecha: string;
  tipo: string;
}

export interface ActualidadDatos {
  destacada: NoticiaPublica | null;
  breves: NoticiaPublica[];
  eventos: EventoPublico[];
}

const DIM_DESTACADA = { ancho: 588, alto: 352, anchoTablet: 704, altoMovil: 316 };
const DIM_BREVE = { ancho: 282, alto: 136, anchoTablet: 340, altoMovil: 135 };

const ACTUALIDAD_ESTATICA: ActualidadDatos = {
  destacada: {
    id: noticiaDestacada.archivo,
    titulo: noticiaDestacada.titulo,
    resumen: noticiaDestacada.resumen,
    alt: noticiaDestacada.alt,
    imagen: `/img/publico/${noticiaDestacada.archivo}.webp`,
    ...DIM_DESTACADA,
  },
  breves: noticiasBreves.map((n) => ({
    id: n.archivo,
    titulo: n.titulo,
    resumen: n.resumen,
    alt: n.alt,
    imagen: `/img/publico/${n.archivo}.webp`,
    ...DIM_BREVE,
  })),
  eventos: proximosEventos.map((e) => ({ id: e.titulo, ...e })),
};

export const obtenerActualidad = cache(() =>
  conRespaldo("actualidad", ACTUALIDAD_ESTATICA, async () => {
    const cliente = db();
    const [noticias, eventos] = await Promise.all([
      cliente
        .from("noticias")
        .select("id, titulo, resumen, imagen_url, imagen_alt, destacada, fecha_publicacion")
        .eq("estado", "publicado")
        .order("destacada", { ascending: false })
        .order("fecha_publicacion", { ascending: false })
        .limit(3),
      cliente
        .from("eventos")
        .select("id, nombre, tipo, fecha")
        .eq("estado", "publicado")
        .gte("fecha", hoyIso())
        .order("fecha")
        .limit(3),
    ]);
    if (noticias.error) throw noticias.error;
    if (eventos.error) throw eventos.error;

    const imagenRespaldo = [
      ACTUALIDAD_ESTATICA.destacada!.imagen,
      ...ACTUALIDAD_ESTATICA.breves.map((b) => b.imagen),
    ];

    const lista = (noticias.data ?? []).map((n, i) => ({
      id: n.id,
      titulo: n.titulo,
      resumen: n.resumen,
      alt: n.imagen_alt ?? "",
      imagen: n.imagen_url ?? imagenRespaldo[i] ?? imagenRespaldo[0],
      ...(i === 0 ? DIM_DESTACADA : DIM_BREVE),
    }));

    return {
      destacada: lista[0] ?? null,
      breves: lista.slice(1),
      eventos: (eventos.data ?? []).map((e) => ({
        id: e.id,
        titulo: e.nombre,
        fecha: formatearFecha(e.fecha),
        tipo: e.tipo,
      })),
    };
  })
);

export interface AliadoPublico {
  id: string;
  nombre: string;
  logoUrl: string | null;
  sitioWeb: string | null;
}

export const obtenerAliados = cache(() =>
  conRespaldo<AliadoPublico[]>("aliados", [], async () => {
    const { data, error } = await db()
      .from("aliados")
      .select("id, nombre, logo_url, sitio_web")
      .eq("estado", "publicado")
      .order("orden");
    if (error) throw error;
    return (data ?? []).map((a) => ({
      id: a.id,
      nombre: a.nombre,
      logoUrl: a.logo_url,
      sitioWeb: a.sitio_web,
    }));
  })
);

/* ------------------------------------------------------------------ */
/* Páginas interiores                                                  */
/* ------------------------------------------------------------------ */

export const obtenerPrincipios = cache(() =>
  conRespaldo<ReadonlyArray<PrincipioInstitucional>>(
    "principios",
    principiosInstitucionales,
    async () => {
      const { data, error } = await db()
        .from("principios")
        .select("id, titulo, descripcion")
        .order("orden");
      if (error) throw error;
      return data && data.length > 0 ? data : null;
    }
  )
);

export const obtenerDatosCarrera = cache(() =>
  conRespaldo<ReadonlyArray<DatoCarrera>>("datos_carrera", datosGeneralesCarrera, async () => {
    const { data, error } = await db()
      .from("datos_carrera")
      .select("etiqueta, valor")
      .order("orden");
    if (error) throw error;
    return data && data.length > 0 ? data : null;
  })
);

export interface DocumentoPublico {
  nombreArchivo: string;
  url: string;
  detalle: string;
}

export const obtenerPlanEstudios = cache(() =>
  conRespaldo<DocumentoPublico>(
    "plan_estudios",
    {
      nombreArchivo: documentoPlanEstudios.archivo,
      url: `/${documentoPlanEstudios.archivo}`,
      detalle: documentoPlanEstudios.detalle,
    },
    async () => {
      const { data, error } = await db()
        .from("documentos")
        .select("nombre_archivo, archivo_url, detalle")
        .eq("clave", "plan_estudios")
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        nombreArchivo: data.nombre_archivo,
        url: data.archivo_url,
        detalle: data.detalle ?? "",
      };
    }
  )
);

export const obtenerAreasDetalle = cache(() =>
  conRespaldo<ReadonlyArray<AreaLaboratorioDetalle>>(
    "areas (detalle)",
    areasLaboratoriosDetalle,
    async () => {
      const { data, error } = await db()
        .from("areas")
        .select("slug, titulo, titulo_detalle, etiqueta_lab, descripcion, herramientas, imagen_url, imagen_alt")
        .eq("estado", "publicado")
        .order("tamano")
        .order("orden");
      if (error) throw error;
      return (data ?? []).map((a) => ({
        id: a.slug,
        etiquetaLab: a.etiqueta_lab ?? "",
        titulo: a.titulo_detalle ?? a.titulo,
        descripcion: a.descripcion,
        herramientas: a.herramientas,
        imagen: a.imagen_url ?? "/img/publico/area-software.webp",
        alt: a.imagen_alt ?? "",
      }));
    }
  )
);

export interface DocentesDatos {
  coordinacion: CoordinacionAcademica | null;
  claustro: ReadonlyArray<PerfilDocentePublico>;
}

export const obtenerDocentes = cache(() =>
  conRespaldo<DocentesDatos>(
    "docentes",
    { coordinacion: coordinacionAcademica, claustro: claustroDocentes },
    async () => {
      const { data, error } = await db()
        .from("docentes")
        // "*" para no fallar si la columna whatsapp aún no existe en la base.
        .select("*")
        .eq("estado", "publicado")
        .order("destacado", { ascending: false })
        .order("orden");
      if (error) throw error;

      const lista = data ?? [];
      const coord = lista.find((d) => d.es_coordinacion);

      return {
        coordinacion: coord
          ? {
              iniciales: inicialesNombre(coord.nombre),
              etiqueta: "Coordinación Académica ICC",
              nombre: coord.nombre,
              cargo: coord.cargo,
              descripcion: coord.descripcion ?? "",
              correo: coord.correo ?? "",
              whatsapp: coord.whatsapp ?? coordinacionAcademica.whatsapp,
              horario: coord.horario ?? "",
              fotoUrl: coord.foto_url ?? null,
              fotoAlt: coord.foto_alt ?? coord.nombre,
            }
          : null,
        claustro: lista
          .filter((d) => !d.es_coordinacion)
          .map((d) => ({
            id: d.id,
            iniciales: inicialesNombre(d.nombre),
            nombre: d.nombre,
            cargo: d.cargo,
            especialidad: d.especialidad,
            correo: d.correo ?? "",
            fotoUrl: d.foto_url ?? null,
            fotoAlt: d.foto_alt ?? d.nombre,
          })),
      };
    }
  )
);

export const obtenerJuntaAeicc = cache(() =>
  conRespaldo<ReadonlyArray<MiembroJuntaAeicc>>("junta_aeicc", juntaDirectivaAeicc, async () => {
    const { data, error } = await db()
      .from("junta_aeicc")
      .select("cargo, nombre, anio_carrera, enfoque, foto_url")
      .eq("estado", "publicado")
      .order("orden");
    if (error) throw error;
    return (data ?? []).map((m) => ({
      cargo: m.cargo,
      nombre: m.nombre,
      detalle: [m.anio_carrera, m.enfoque].filter(Boolean).join(" · "),
      fotoUrl: m.foto_url ?? null,
    }));
  })
);
