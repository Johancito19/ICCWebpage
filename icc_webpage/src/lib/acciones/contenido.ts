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
  fechaAIso,
  heroADb,
  miembroJuntaADb,
  miembroJuntaDesdeDb,
  noticiaADb,
  noticiaDesdeDb,
} from "@/lib/data/mapeos";
import {
  esFechaIsoValida,
  esUrlNavegacionSegura,
  esUrlRecursoSegura,
  validarTexto,
} from "@/lib/seguridad/validacion";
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

function esUrlExternaOAbsoluta(valor: string): boolean {
  const limpio = valor.trim();
  return /^(https?:|javascript:|data:|vbscript:|\/\/)/i.test(limpio) || limpio.startsWith("/");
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

  const campos = [
    validarTexto(hero.antetitulo, "El antetítulo", { requerido: true, max: 120 }),
    validarTexto(hero.titular, "El titular", { requerido: true, max: 160 }),
    validarTexto(hero.subtitulo, "El subtítulo", { requerido: true, max: 240 }),
    validarTexto(hero.botonPrimario, "El botón primario", { requerido: true, max: 60 }),
    validarTexto(hero.botonSecundario, "El botón secundario", { requerido: true, max: 60 }),
  ];
  for (const r of campos) {
    if (!r.ok) return r;
  }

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

  const alt = validarTexto(foto.textoAlternativo, "El texto alternativo", { max: 240 });
  if (!alt.ok) return alt;
  if (foto.url && !esUrlRecursoSegura(foto.url)) {
    return { ok: false, error: "La URL de la fotografía no es válida o no está permitida." };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

  const cambios: { imagen_alt: string | null; imagen_url?: string } = {
    imagen_alt: alt.valor || null,
  };
  if (foto.url) cambios.imagen_url = foto.url.trim();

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

  const titulo = validarTexto(texto.titulo, "El título", { requerido: true, max: 180 });
  if (!titulo.ok) return titulo;
  const subtitulo = validarTexto(texto.subtitulo, "El subtítulo", { max: 180 });
  if (!subtitulo.ok) return subtitulo;
  const descripcion = validarTexto(texto.descripcion, "La descripción", {
    requerido: true,
    max: 1500,
  });
  if (!descripcion.ok) return descripcion;

  const limpio: TextoSeccion = {
    titulo: titulo.valor,
    subtitulo: subtitulo.valor,
    descripcion: descripcion.valor,
  };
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

  for (const [clave, valor] of Object.entries(cifras)) {
    const v = validarTexto(valor, `La cifra de ${clave}`, { requerido: true, max: 20 });
    if (!v.ok) return v;
  }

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

  const validaciones = [
    validarTexto(noticia.titulo, "El título", { requerido: true, max: 200 }),
    validarTexto(noticia.resumen, "El resumen", { max: 500 }),
    validarTexto(noticia.categoria, "La categoría", { max: 60 }),
    validarTexto(noticia.textoAlternativo, "El texto alternativo", { max: 240 }),
  ];
  for (const v of validaciones) {
    if (!v.ok) return v;
  }
  if (noticia.fechaPublicacion) {
    const iso = fechaAIso(noticia.fechaPublicacion);
    if (!esFechaIsoValida(iso)) {
      return { ok: false, error: "La fecha de publicación no tiene un formato válido." };
    }
  }
  if (
    supabaseConfigurado() &&
    noticia.fotografia &&
    esUrlExternaOAbsoluta(noticia.fotografia) &&
    !esUrlRecursoSegura(noticia.fotografia)
  ) {
    return { ok: false, error: "La URL de la fotografía de la noticia no es válida." };
  }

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

  const validaciones = [
    validarTexto(evento.nombre, "El nombre del evento", { requerido: true, max: 180 }),
    validarTexto(evento.tipo, "El tipo de evento", { max: 60 }),
    validarTexto(evento.modalidad, "La modalidad", { max: 60 }),
    validarTexto(evento.lugar, "El lugar", { max: 160 }),
    validarTexto(evento.descripcion, "La descripción", { max: 2000 }),
  ];
  for (const v of validaciones) {
    if (!v.ok) return v;
  }
  if (!esFechaIsoValida(fechaAIso(evento.fecha))) {
    return { ok: false, error: "La fecha del evento no es válida." };
  }
  if (evento.enlaceInscripcion?.trim() && !esUrlNavegacionSegura(evento.enlaceInscripcion)) {
    return {
      ok: false,
      error: "El enlace de inscripción debe iniciar con https:// o http://.",
    };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: evento };
  return guardar("eventos", evento.id, eventoADb(evento), eventoDesdeDb);
}

export async function eliminarEvento(id: string) {
  return eliminar("eventos", id);
}

export async function guardarArea(area: AreaAdmin): Promise<ResultadoAccion<AreaAdmin>> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;

  const validaciones = [
    validarTexto(area.nombre, "El nombre del área", { requerido: true, max: 140 }),
    validarTexto(area.descripcion, "La descripción", { max: 1200 }),
    validarTexto(area.textoAlternativo, "El texto alternativo", { max: 240 }),
  ];
  for (const v of validaciones) {
    if (!v.ok) return v;
  }
  if (
    supabaseConfigurado() &&
    area.fotografia &&
    esUrlExternaOAbsoluta(area.fotografia) &&
    !esUrlRecursoSegura(area.fotografia)
  ) {
    return { ok: false, error: "La URL de la fotografía del área no es válida." };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: area };
  return guardar("areas", area.id, areaADb(area), areaDesdeDb, { tieneSlug: true });
}

export async function eliminarArea(id: string) {
  return eliminar("areas", id);
}

export async function reordenarAreas(ids: string[]): Promise<ResultadoAccion> {
  const sesion = await verificarSesion();
  if (!sesion.ok) return sesion;
  if (!Array.isArray(ids) || ids.length > 50) {
    return { ok: false, error: "Lista de áreas no válida." };
  }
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

  const nombre = validarTexto(aliado.nombre, "El nombre del aliado", { requerido: true, max: 120 });
  if (!nombre.ok) return nombre;
  if (
    typeof aliado.posicion !== "number" ||
    !Number.isInteger(aliado.posicion) ||
    aliado.posicion < 1 ||
    aliado.posicion > 20
  ) {
    return { ok: false, error: "La posición del aliado no es válida." };
  }
  if (
    supabaseConfigurado() &&
    aliado.logo &&
    esUrlExternaOAbsoluta(aliado.logo) &&
    !esUrlRecursoSegura(aliado.logo)
  ) {
    return { ok: false, error: "La URL del logotipo no es válida." };
  }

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

  const validaciones = [
    validarTexto(docente.nombreCargo, "El nombre y cargo", { requerido: true, max: 200 }),
    validarTexto(docente.especialidadJornada, "La especialidad", { requerido: true, max: 400 }),
    validarTexto(docente.periodo, "El período", { max: 60 }),
    validarTexto(docente.horario ?? "", "El horario", { max: 180 }),
    validarTexto(docente.descripcion ?? "", "La descripción", { max: 1000 }),
  ];
  for (const v of validaciones) {
    if (!v.ok) return v;
  }
  if (foto?.url && !esUrlRecursoSegura(foto.url)) {
    return { ok: false, error: "La URL de la fotografía del docente no es válida." };
  }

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
    fila.foto_url = foto.url.trim();
    fila.foto_alt = foto.textoAlternativo.trim().slice(0, 240) || null;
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

  const nombre = validarTexto(plan.nombreArchivo, "El nombre del archivo", {
    requerido: true,
    max: 160,
  });
  if (!nombre.ok) return nombre;
  const detalle = validarTexto(plan.detalle, "El detalle del documento", { max: 200 });
  if (!detalle.ok) return detalle;
  if (plan.url && !esUrlRecursoSegura(plan.url)) {
    return { ok: false, error: "La URL del documento PDF no es válida." };
  }

  const resultado: DocumentoPlanEstudios = {
    etiqueta: "Documento PDF Oficial",
    nombreArchivo: nombre.valor,
    detalle: detalle.valor,
  };
  if (!supabaseConfigurado()) return { ok: true, dato: resultado };
  if (sesion.dato !== "COORDINADOR") {
    return { ok: false, error: "Solo el Coordinador puede cambiar el plan de estudios." };
  }

  const cambios: { nombre_archivo: string; detalle: string; archivo_url?: string } = {
    nombre_archivo: nombre.valor,
    detalle: detalle.valor,
  };
  if (plan.url) cambios.archivo_url = plan.url.trim();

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

  const validaciones = [
    validarTexto(miembro.cargo, "El cargo", { requerido: true, max: 120 }),
    validarTexto(miembro.nombre, "El nombre", { requerido: true, max: 140 }),
    validarTexto(miembro.anioCarrera, "El año de carrera", { max: 40 }),
    validarTexto(miembro.enfoque, "El enfoque", { max: 140 }),
    validarTexto(miembro.periodo, "El período", { max: 60 }),
  ];
  for (const v of validaciones) {
    if (!v.ok) return v;
  }
  if (
    supabaseConfigurado() &&
    miembro.fotoPreviewUrl &&
    esUrlExternaOAbsoluta(miembro.fotoPreviewUrl) &&
    !esUrlRecursoSegura(miembro.fotoPreviewUrl)
  ) {
    return { ok: false, error: "La URL de la fotografía no es válida." };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: miembro };
  return guardar("junta_aeicc", miembro.id, miembroJuntaADb(miembro), miembroJuntaDesdeDb);
}

export async function eliminarMiembroJunta(id: string) {
  return eliminar("junta_aeicc", id);
}
