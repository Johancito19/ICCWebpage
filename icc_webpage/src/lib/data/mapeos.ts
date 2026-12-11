/**
 * Conversión entre las filas de Supabase y los tipos que ya usan las
 * pantallas del panel (src/data/admin-*.ts). Así las páginas del admin no
 * necesitan cambiar su forma de trabajar.
 */
import type {
  DatosCifrasEditor,
  DatosHeroEditor,
  MiembroJuntaAdmin,
  PerfilDocenteAdmin,
} from "@/data/admin-base";
import type {
  AliadoAdmin,
  AreaAdmin,
  EventoAdmin,
  NoticiaAdmin,
  RolUsuarioAdmin,
  EstadoUsuarioAdmin,
  UsuarioAdmin,
} from "@/data/admin-modulos";
import { inicialesNombre } from "@/lib/imagenes";
import type { Database } from "@/lib/supabase/database.types";

type Tablas = Database["public"]["Tables"];
type Row<T extends keyof Tablas> = Tablas[T]["Row"];
type Insert<T extends keyof Tablas> = Tablas[T]["Insert"];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Los modales crean ids temporales ("noticia-1712…"); solo los UUID existen en BD. */
export function esIdDeBaseDeDatos(id: string | number | undefined | null): id is string {
  return typeof id === "string" && UUID.test(id);
}

/* ---------- Fechas ---------- */

/** "24/11/2026" → "2026-11-24" (acepta también ISO) */
export function fechaAIso(fecha: string): string {
  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(fecha.trim());
  if (dmy) {
    const [, d, m, a] = dmy;
    return `${a}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return fecha.trim();
}

/** "2026-11-24" → "24/11/2026" */
export function isoAFecha(iso: string): string {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

export function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const vacioANull = (v: string | undefined | null) => (v && v.trim() ? v.trim() : null);

/* ---------- Hero y cifras ---------- */

export function heroDesdeDb(r: Row<"contenido_hero">): DatosHeroEditor {
  return {
    antetitulo: r.antetitulo,
    subtitulo: r.subtitulo,
    titular: r.titular,
    botonPrimario: r.boton_primario,
    botonSecundario: r.boton_secundario,
  };
}

export function heroADb(h: DatosHeroEditor): Insert<"contenido_hero"> {
  return {
    id: 1,
    antetitulo: h.antetitulo.trim(),
    subtitulo: h.subtitulo.trim(),
    titular: h.titular.trim(),
    boton_primario: h.botonPrimario.trim(),
    boton_secundario: h.botonSecundario.trim(),
  };
}

const CLAVES_CIFRAS = ["estudiantes", "docentes", "laboratorios", "convenios"] as const;

export function cifrasDesdeDb(filas: Row<"indicadores">[]): DatosCifrasEditor {
  const porClave = new Map(filas.map((f) => [f.clave, f.valor]));
  return {
    estudiantes: porClave.get("estudiantes") ?? "",
    docentes: porClave.get("docentes") ?? "",
    laboratorios: porClave.get("laboratorios") ?? "",
    convenios: porClave.get("convenios") ?? "",
  };
}

export function cifrasADb(c: DatosCifrasEditor) {
  return CLAVES_CIFRAS.map((clave) => ({ clave, valor: c[clave].trim() }));
}

/* ---------- Noticias ---------- */

export function noticiaDesdeDb(r: Row<"noticias">): NoticiaAdmin {
  return {
    id: r.id,
    titulo: r.titulo,
    resumen: r.resumen,
    contenido: r.contenido,
    categoria: r.categoria,
    fechaPublicacion: isoAFecha(r.fecha_publicacion),
    fotografia: r.imagen_url ?? "",
    textoAlternativo: r.imagen_alt ?? "",
    estado: r.estado,
    destacada: r.destacada,
  };
}

export function noticiaADb(n: NoticiaAdmin): Insert<"noticias"> {
  return {
    slug: slugificar(n.titulo) || `noticia-${Date.now()}`,
    titulo: n.titulo.trim(),
    resumen: n.resumen.trim(),
    contenido: n.contenido.trim(),
    categoria: n.categoria.trim() || "Institucional",
    fecha_publicacion: n.fechaPublicacion ? fechaAIso(n.fechaPublicacion) : undefined,
    imagen_url: vacioANull(n.fotografia),
    imagen_alt: vacioANull(n.textoAlternativo),
    estado: n.estado,
    destacada: n.destacada,
  };
}

/* ---------- Eventos ---------- */

export function eventoDesdeDb(r: Row<"eventos">): EventoAdmin {
  return {
    id: r.id,
    nombre: r.nombre,
    tipo: r.tipo,
    modalidad: r.modalidad,
    fecha: isoAFecha(r.fecha),
    hora: r.hora ? r.hora.slice(0, 5) : "",
    lugar: r.lugar,
    descripcion: r.descripcion,
    enlaceInscripcion: r.enlace_inscripcion ?? "",
    estado: r.estado,
  };
}

export function eventoADb(e: EventoAdmin): Insert<"eventos"> {
  return {
    nombre: e.nombre.trim(),
    tipo: e.tipo.trim() || "Taller",
    modalidad: e.modalidad.trim() || "Presencial",
    fecha: fechaAIso(e.fecha),
    hora: vacioANull(e.hora),
    lugar: e.lugar.trim(),
    descripcion: e.descripcion.trim(),
    enlace_inscripcion: vacioANull(e.enlaceInscripcion),
    estado: e.estado,
  };
}

/* ---------- Áreas ---------- */

export function areaDesdeDb(r: Row<"areas">): AreaAdmin {
  return {
    id: r.id,
    nombre: r.titulo,
    descripcion: r.descripcion,
    tamano: r.tamano === "principal" ? "Principal (Col 2x)" : "Secundaria",
    estado: r.estado === "publicado" ? "Publicado" : "Borrador",
    fotografia: r.imagen_url ?? "",
    textoAlternativo: r.imagen_alt ?? "",
  };
}

export function areaADb(a: AreaAdmin): Insert<"areas"> {
  return {
    slug: slugificar(a.nombre) || `area-${Date.now()}`,
    titulo: a.nombre.trim(),
    descripcion: a.descripcion.trim(),
    tamano: a.tamano === "Principal (Col 2x)" ? "principal" : "secundaria",
    estado: a.estado === "Publicado" ? "publicado" : "borrador",
    // "fotografia" en el panel puede ser un nombre descriptivo o una URL.
    imagen_url: /^(https?:)?\/\//.test(a.fotografia) || a.fotografia.startsWith("/")
      ? a.fotografia
      : undefined,
    imagen_alt: vacioANull(a.textoAlternativo),
  };
}

/* ---------- Aliados ---------- */

export function aliadoDesdeDb(r: Row<"aliados">): AliadoAdmin {
  return {
    id: r.id,
    nombre: r.nombre,
    logo: r.logo_url ?? "",
    posicion: r.orden,
    estado: r.estado === "publicado" ? "Publicado" : "Borrador",
  };
}

export function aliadoADb(a: AliadoAdmin): Insert<"aliados"> {
  return {
    nombre: a.nombre.trim(),
    logo_url: vacioANull(a.logo),
    orden: a.posicion,
    estado: a.estado === "Publicado" ? "publicado" : "borrador",
  };
}

/* ---------- Docentes ---------- */

/** El panel junta datos en un solo texto: "Nombre · Cargo" y "Especialidad · Jornada". */
function separar(texto: string): [string, string] {
  const i = texto.indexOf(" · ");
  return i === -1 ? [texto.trim(), ""] : [texto.slice(0, i).trim(), texto.slice(i + 3).trim()];
}

export function docenteDesdeDb(r: Row<"docentes">): PerfilDocenteAdmin {
  const publicado = r.estado === "publicado";
  return {
    id: r.id,
    nombreCargo: r.cargo ? `${r.nombre} · ${r.cargo}` : r.nombre,
    especialidadJornada: r.jornada ? `${r.especialidad} · ${r.jornada}` : r.especialidad,
    periodo: r.periodo ?? "",
    estadoTexto: !publicado ? "Borrador" : r.destacado ? "Destacada" : "Publicado",
    estadoTipo: publicado ? "publicado" : "neutral",
    fotoUrl: r.foto_url ?? undefined,
    fotoAlt: r.foto_alt ?? undefined,
  };
}

export function docenteADb(d: PerfilDocenteAdmin): Insert<"docentes"> {
  const [nombre, cargo] = separar(d.nombreCargo);
  const [especialidad, jornada] = separar(d.especialidadJornada);
  return {
    nombre,
    cargo,
    especialidad,
    jornada: vacioANull(jornada),
    periodo: vacioANull(d.periodo),
    destacado: d.estadoTexto === "Destacada",
    estado: d.estadoTipo === "publicado" ? "publicado" : "borrador",
  };
}

/* ---------- Junta AEICC ---------- */

export function miembroJuntaDesdeDb(r: Row<"junta_aeicc">): MiembroJuntaAdmin {
  const publicado = r.estado === "publicado";
  return {
    id: r.id,
    iniciales: inicialesNombre(r.nombre),
    cargo: r.cargo,
    nombre: r.nombre,
    anioCarrera: r.anio_carrera ?? "",
    enfoque: r.enfoque ?? "",
    periodo: r.periodo ?? "",
    fotografia: r.foto_url ?? "Sin fotografía asignada",
    fotoPreviewUrl: r.foto_url ?? undefined,
    estadoTexto: !publicado ? "Borrador" : r.destacado ? "Destacada" : "Publicado",
    estadoTipo: publicado ? "publicado" : "neutral",
  };
}

export function miembroJuntaADb(m: MiembroJuntaAdmin): Insert<"junta_aeicc"> {
  const foto = m.fotoPreviewUrl && /^https?:\/\//.test(m.fotoPreviewUrl) ? m.fotoPreviewUrl : null;
  return {
    cargo: m.cargo.trim(),
    nombre: m.nombre.trim(),
    anio_carrera: vacioANull(m.anioCarrera),
    enfoque: vacioANull(m.enfoque),
    periodo: vacioANull(m.periodo),
    foto_url: foto,
    destacado: m.estadoTexto === "Destacada",
    estado: m.estadoTipo === "publicado" ? "publicado" : "borrador",
  };
}

/* ---------- Usuarios ---------- */

export type UsuarioPanel = UsuarioAdmin;

const FORMATO_ACCESO = new Intl.DateTimeFormat("es-HN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Tegucigalpa",
});

export function usuarioDesdeDb(r: Row<"perfiles">): UsuarioPanel {
  return {
    id: r.id,
    nombre: r.nombre,
    correo: r.correo,
    rol: r.rol === "COORDINADOR" ? "Coordinador" : "Editor",
    estado: r.estado === "activo" ? "Activo" : r.estado === "pendiente" ? "Pendiente" : "Suspendido",
    ultimoAcceso: r.ultimo_acceso ? FORMATO_ACCESO.format(new Date(r.ultimo_acceso)) : "Sin acceso aún",
  };
}

export function rolADb(rol: RolUsuarioAdmin) {
  return rol === "Coordinador" ? ("COORDINADOR" as const) : ("EDITOR" as const);
}

export function estadoUsuarioADb(estado: EstadoUsuarioAdmin) {
  return estado === "Activo"
    ? ("activo" as const)
    : estado === "Pendiente"
      ? ("pendiente" as const)
      : ("suspendido" as const);
}
