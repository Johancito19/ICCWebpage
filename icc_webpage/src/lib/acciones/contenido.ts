"use server";

import { revalidatePath } from "next/cache";
import type {
  ClaveSeccionTexto,
  DatosCifrasEditor,
  DatosHeroEditor,
  DocumentoPlanEstudios,
  MiembroJuntaAdmin,
  PerfilDocenteAdmin,
  TextoSeccion,
} from "@/data/admin-base";
import type {
  AliadoAdmin,
  AreaAdmin,
  EventoAdmin,
  NoticiaAdmin,
} from "@/data/admin-modulos";
import { getAdminSession } from "@/lib/auth/dal";
import {
  aliadoADb,
  aliadoDesdeDb,
  areaADb,
  areaDesdeDb,
  cifrasADb,
  docenteADb,
  docenteDesdeDb,
  esIdDeBaseDeDatos,
  eventoADb,
  eventoDesdeDb,
  heroADb,
  miembroJuntaADb,
  miembroJuntaDesdeDb,
  noticiaADb,
  noticiaDesdeDb,
} from "@/lib/data/mapeos";
import { supabaseConfigurado } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mensajeError, type ResultadoAccion } from "./tipos";

type Tablas = Database["public"]["Tables"];
type TablaEditable = "noticias" | "eventos" | "areas" | "aliados" | "docentes" | "junta_aeicc";

interface ErrorDb {
  code?: string;
  message?: string;
}
type RespuestaDb<T> = PromiseLike<{ data: T | null; error: ErrorDb | null }>;

interface ConstructorTabla<R, I> {
  insert(fila: I): { select(): { single(): RespuestaDb<R> } };
  update(fila: Partial<I>): { eq(col: string, val: string): { select(): { single(): RespuestaDb<R> } } };
  delete(): { eq(col: string, val: string): RespuestaDb<null> };
}

async function tabla<T extends TablaEditable>(nombre: T) {
  const supabase = await createSupabaseServerClient();
  return supabase.from(nombre) as unknown as ConstructorTabla<
    Tablas[T]["Row"],
    Tablas[T]["Insert"]
  >;
}

function revalidarSitio() {
  revalidatePath("/", "layout");
}

async function verificarSesion(): Promise<ResultadoAccion<"COORDINADOR" | "EDITOR">> {
  const sesion = await getAdminSession();
  if (!sesion) return { ok: false, error: "Tu sesión expiró. Inicia sesión nuevamente." };
  return { ok: true, dato: sesion.rol };
}

async function guardar<T extends TablaEditable, Salida>(
  nombre: T,
  id: string,
  fila: Tablas[T]["Insert"],
  desdeDb: (r: Tablas[T]["Row"]) => Salida,
  opciones: { tieneSlug?: boolean } = {}
): Promise<ResultadoAccion<Salida>> {
  const t = await tabla(nombre);

  if (esIdDeBaseDeDatos(id)) {
    const cambios: Partial<Tablas[T]["Insert"]> & { slug?: string } = { ...fila };
    if (opciones.tieneSlug) delete cambios.slug;
    const { data, error } = await t.update(cambios).eq("id", id).select().single();
    if (error || !data) return { ok: false, error: mensajeError(error) };
    revalidarSitio();
    return { ok: true, dato: desdeDb(data) };
  }

  let { data, error } = await t.insert(fila).select().single();

  if (error?.code === "23505" && opciones.tieneSlug && error.message?.includes("slug")) {
    const conSlug = fila as Tablas[T]["Insert"] & { slug: string };
    ({ data, error } = await t
      .insert({ ...conSlug, slug: `${conSlug.slug}-${Date.now().toString(36)}` })
      .select()
      .single());
  }

  if (error || !data) return { ok: false, error: mensajeError(error) };
  revalidarSitio();
  return { ok: true, dato: desdeDb(data) };
}

async function eliminar(nombre: TablaEditable, id: string): Promise<ResultadoAccion> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado() || !esIdDeBaseDeDatos(id)) return { ok: true, dato: undefined };
  if (sesion.dato !== "COORDINADOR") {
    return { ok: false, error: "Solo el Coordinador puede eliminar contenido." };
  }

  const t = await tabla(nombre);
  const { error } = await t.delete().eq("id", id);
  if (error) return { ok: false, error: mensajeError(error) };
  revalidarSitio();
  return { ok: true, dato: undefined };
}

export async function guardarHero(hero: DatosHeroEditor): Promise<ResultadoAccion<DatosHeroEditor>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: hero };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contenido_hero").update(heroADb(hero)).eq("id", 1);
  if (error) return { ok: false, error: mensajeError(error) };
  revalidarSitio();
  return { ok: true, dato: hero };
}

export async function guardarFotoHero(foto: {
  url: string | null;
  textoAlternativo: string;
}): Promise<ResultadoAccion> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

  const cambios: { imagen_alt: string | null; imagen_url?: string } = {
    imagen_alt: foto.textoAlternativo.trim() || null,
  };
  if (foto.url) cambios.imagen_url = foto.url;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contenido_hero").update(cambios).eq("id", 1);
  if (error) return { ok: false, error: mensajeError(error) };
  revalidarSitio();
  return { ok: true, dato: undefined };
}

const CLAVES_SECCION_TEXTO: ClaveSeccionTexto[] = ["quienes_somos", "asociacion"];

export async function guardarTextoSeccion(
  clave: ClaveSeccionTexto,
  texto: TextoSeccion
): Promise<ResultadoAccion<TextoSeccion>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!CLAVES_SECCION_TEXTO.includes(clave)) {
    return { ok: false, error: "Sección no válida." };
  }

  const limpio: TextoSeccion = {
    titulo: texto.titulo.trim(),
    subtitulo: texto.subtitulo.trim(),
    descripcion: texto.descripcion.trim(),
  };
  if (!limpio.titulo || !limpio.descripcion) {
    return { ok: false, error: "El título y la descripción no pueden quedar vacíos." };
  }
  if (!supabaseConfigurado()) return { ok: true, dato: limpio };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("secciones_texto")
    .upsert({ id: clave, ...limpio }, { onConflict: "id" });
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") {
      return {
        ok: false,
        error:
          "Falta actualizar la base de datos: ejecuta supabase/schema.sql en Supabase para poder editar este texto.",
      };
    }
    return { ok: false, error: mensajeError(error) };
  }
  revalidarSitio();
  return { ok: true, dato: limpio };
}

export async function guardarCifras(
  cifras: DatosCifrasEditor
): Promise<ResultadoAccion<DatosCifrasEditor>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: cifras };

  const supabase = await createSupabaseServerClient();
  for (const { clave, valor } of cifrasADb(cifras)) {
    const { error } = await supabase.from("indicadores").update({ valor }).eq("clave", clave);
    if (error) return { ok: false, error: mensajeError(error) };
  }
  revalidarSitio();
  return { ok: true, dato: cifras };
}

export async function guardarNoticia(noticia: NoticiaAdmin): Promise<ResultadoAccion<NoticiaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: noticia };

  if (noticia.destacada) {
    const supabase = await createSupabaseServerClient();
    let q = supabase.from("noticias").update({ destacada: false }).eq("destacada", true);
    if (esIdDeBaseDeDatos(noticia.id)) q = q.neq("id", noticia.id);
    const { error } = await q;
    if (error) return { ok: false, error: mensajeError(error) };
  }

  return guardar("noticias", noticia.id, noticiaADb(noticia), noticiaDesdeDb, { tieneSlug: true });
}

export async function eliminarNoticia(id: string) {
  return eliminar("noticias", id);
}

export async function guardarEvento(evento: EventoAdmin): Promise<ResultadoAccion<EventoAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: evento };
  return guardar("eventos", evento.id, eventoADb(evento), eventoDesdeDb);
}

export async function eliminarEvento(id: string) {
  return eliminar("eventos", id);
}

export async function guardarArea(area: AreaAdmin): Promise<ResultadoAccion<AreaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: area };
  return guardar("areas", area.id, areaADb(area), areaDesdeDb, { tieneSlug: true });
}

export async function eliminarArea(id: string) {
  return eliminar("areas", id);
}

export async function reordenarAreas(ids: string[]): Promise<ResultadoAccion> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

  const supabase = await createSupabaseServerClient();
  const validos = ids.filter(esIdDeBaseDeDatos);
  for (const [indice, id] of validos.entries()) {
    const { error } = await supabase
      .from("areas")
      .update({ orden: indice + 1 })
      .eq("id", id);
    if (error) return { ok: false, error: mensajeError(error) };
  }
  revalidarSitio();
  return { ok: true, dato: undefined };
}

export async function guardarAliado(aliado: AliadoAdmin): Promise<ResultadoAccion<AliadoAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: aliado };
  return guardar("aliados", aliado.id, aliadoADb(aliado), aliadoDesdeDb);
}

export async function eliminarAliado(id: string) {
  return eliminar("aliados", id);
}

export async function guardarDocente(
  docente: PerfilDocenteAdmin,
  foto?: { url: string; textoAlternativo: string } | null
): Promise<ResultadoAccion<PerfilDocenteAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;

  const whatsappLimpio = docente.whatsapp ? docente.whatsapp.replace(/\D/g, "") : "";
  if (docente.esCoordinacion && whatsappLimpio && !/^[0-9]{8,15}$/.test(whatsappLimpio)) {
    return {
      ok: false,
      error: "El número de WhatsApp debe tener entre 8 y 15 dígitos (ej. 50495000563).",
    };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: docente };

  if (docente.esCoordinacion) {
    const supabase = await createSupabaseServerClient();
    let q = supabase
      .from("docentes")
      .update({ es_coordinacion: false })
      .eq("es_coordinacion", true);
    if (esIdDeBaseDeDatos(docente.id)) q = q.neq("id", docente.id);
    const { error } = await q;
    if (error) return { ok: false, error: mensajeError(error) };
  }

  const fila = docenteADb(docente);
  if (foto?.url) {
    fila.foto_url = foto.url;
    fila.foto_alt = foto.textoAlternativo.trim() || null;
  }
  return guardar("docentes", docente.id, fila, docenteDesdeDb);
}

export async function guardarPlanEstudios(plan: {
  nombreArchivo: string;
  url: string | null;
  detalle: string;
}): Promise<ResultadoAccion<DocumentoPlanEstudios>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  const resultado: DocumentoPlanEstudios = {
    etiqueta: "Documento PDF Oficial",
    nombreArchivo: plan.nombreArchivo,
    detalle: plan.detalle,
  };
  if (!supabaseConfigurado()) return { ok: true, dato: resultado };
  if (sesion.dato !== "COORDINADOR") {
    return { ok: false, error: "Solo el Coordinador puede cambiar el plan de estudios." };
  }

  const cambios: { nombre_archivo: string; detalle: string; archivo_url?: string } = {
    nombre_archivo: plan.nombreArchivo,
    detalle: plan.detalle,
  };
  if (plan.url) cambios.archivo_url = plan.url;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("documentos")
    .update(cambios)
    .eq("clave", "plan_estudios");
  if (error) return { ok: false, error: mensajeError(error) };
  revalidarSitio();
  return { ok: true, dato: resultado };
}

export async function eliminarDocente(id: string) {
  return eliminar("docentes", id);
}

export async function guardarMiembroJunta(
  miembro: MiembroJuntaAdmin
): Promise<ResultadoAccion<MiembroJuntaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: miembro };
  return guardar("junta_aeicc", miembro.id, miembroJuntaADb(miembro), miembroJuntaDesdeDb);
}

export async function eliminarMiembroJunta(id: string) {
  return eliminar("junta_aeicc", id);
}
