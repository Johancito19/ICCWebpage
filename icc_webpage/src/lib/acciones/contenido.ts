"use server";

import { revalidatePath } from "next/cache";
import type {
  DatosCifrasEditor,
  DatosHeroEditor,
  DocumentoPlanEstudios,
  MiembroJuntaAdmin,
  PerfilDocenteAdmin,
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

/*
 * Server Actions del contenido del panel.
 *
 * Reciben y devuelven los mismos tipos que ya usan las pantallas del admin.
 * Uso típico en un componente de cliente:
 *
 *   const r = await guardarNoticia(noticia);
 *   if (!r.ok) return alert(r.error);
 *   setNoticias((prev) => reemplazarOAgregar(prev, r.dato));
 *
 * Sin Supabase configurado devuelven el mismo objeto (modo demo, solo estado local).
 */

type Tablas = Database["public"]["Tables"];
type TablaEditable = "noticias" | "eventos" | "areas" | "aliados" | "docentes" | "junta_aeicc";

interface ErrorDb {
  code?: string;
  message?: string;
}
type RespuestaDb<T> = PromiseLike<{ data: T | null; error: ErrorDb | null }>;

/** Vista mínima del query builder para poder escribir helpers genéricos. */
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

/** Publica los cambios en el sitio público. */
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
    // Al editar no se cambia el slug (mantiene enlaces estables).
    const cambios: Partial<Tablas[T]["Insert"]> & { slug?: string } = { ...fila };
    if (opciones.tieneSlug) delete cambios.slug;
    const { data, error } = await t.update(cambios).eq("id", id).select().single();
    if (error || !data) return { ok: false, error: mensajeError(error) };
    revalidarSitio();
    return { ok: true, dato: desdeDb(data) };
  }

  let { data, error } = await t.insert(fila).select().single();

  // Slug repetido: reintentar con un sufijo único.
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

/* ------------------------------------------------------------------ */
/* Hero y cifras                                                       */
/* ------------------------------------------------------------------ */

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

/** Guarda la fotografía de portada (URL ya subida a Storage) y su texto alternativo. */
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

/* ------------------------------------------------------------------ */
/* Noticias y eventos                                                  */
/* ------------------------------------------------------------------ */

export async function guardarNoticia(noticia: NoticiaAdmin): Promise<ResultadoAccion<NoticiaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: noticia };

  if (noticia.destacada) {
    // Solo puede haber una destacada: quitar la marca a las demás.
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

/* ------------------------------------------------------------------ */
/* Áreas y aliados                                                     */
/* ------------------------------------------------------------------ */

export async function guardarArea(area: AreaAdmin): Promise<ResultadoAccion<AreaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: area };
  return guardar("areas", area.id, areaADb(area), areaDesdeDb, { tieneSlug: true });
}

export async function eliminarArea(id: string) {
  return eliminar("areas", id);
}

/** Guarda el orden de las tarjetas de áreas (ids en el orden deseado). */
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

/* ------------------------------------------------------------------ */
/* Docentes y junta AEICC                                              */
/* ------------------------------------------------------------------ */

export async function guardarDocente(
  docente: PerfilDocenteAdmin,
  /** Foto ya subida a Storage (opcional). */
  foto?: { url: string; textoAlternativo: string } | null
): Promise<ResultadoAccion<PerfilDocenteAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!supabaseConfigurado()) return { ok: true, dato: docente };

  const fila = docenteADb(docente);
  if (foto?.url) {
    fila.foto_url = foto.url;
    fila.foto_alt = foto.textoAlternativo.trim() || null;
  }
  return guardar("docentes", docente.id, fila, docenteDesdeDb);
}

/** Plan de estudios (solo Coordinador). `url` = PDF ya subido a Storage, o null para no cambiarlo. */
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
