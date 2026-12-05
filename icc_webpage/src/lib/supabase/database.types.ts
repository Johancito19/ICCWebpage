/**
 * Tipos de la base de datos de Supabase (escritos a mano según supabase/schema.sql).
 *
 * Cuando el proyecto esté conectado puedes regenerarlos automáticamente con:
 *   npx supabase gen types typescript --project-id <ID_PROYECTO> > src/lib/supabase/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type RolAdminDb = "COORDINADOR" | "EDITOR";
export type EstadoUsuarioDb = "activo" | "pendiente" | "suspendido";
export type EstadoPublicacionDb = "publicado" | "borrador";
export type TamanoTarjetaDb = "principal" | "secundaria";

/** Columnas que la base de datos llena sola. */
type Auditoria = {
  created_at: string;
  updated_at: string;
  updated_by: string | null;
};

/**
 * Construye Row / Insert / Update al estilo de `supabase gen types`.
 * `Opcionales` son las columnas con valor por defecto o que aceptan null.
 */
type Tabla<Row, Opcionales extends keyof Row> = {
  Row: Row;
  Insert: Omit<Row, Opcionales> & Partial<Pick<Row, Opcionales>>;
  Update: Partial<Row>;
  Relationships: [];
};

export type PerfilRow = Auditoria & {
  id: string;
  nombre: string;
  correo: string;
  rol: RolAdminDb;
  estado: EstadoUsuarioDb;
  ultimo_acceso: string | null;
};

export type ContenidoHeroRow = Auditoria & {
  id: number;
  antetitulo: string;
  titular: string;
  subtitulo: string;
  boton_primario: string;
  boton_primario_href: string;
  boton_secundario: string;
  boton_secundario_href: string;
  imagen_url: string | null;
  imagen_alt: string | null;
};

export type IndicadorRow = Auditoria & {
  id: string;
  clave: string;
  nombre: string;
  valor: string;
  sufijo: string;
  orden: number;
};

export type AreaRow = Auditoria & {
  id: string;
  slug: string;
  titulo: string;
  titulo_detalle: string | null;
  etiqueta_lab: string | null;
  descripcion: string;
  herramientas: string[];
  tamano: TamanoTarjetaDb;
  imagen_url: string | null;
  imagen_alt: string | null;
  pie_foto: string | null;
  orden: number;
  estado: EstadoPublicacionDb;
};

export type NoticiaRow = Auditoria & {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  categoria: string;
  fecha_publicacion: string;
  imagen_url: string | null;
  imagen_alt: string | null;
  destacada: boolean;
  estado: EstadoPublicacionDb;
  autor_id: string | null;
};

export type EventoRow = Auditoria & {
  id: string;
  nombre: string;
  tipo: string;
  modalidad: string;
  fecha: string;
  hora: string | null;
  lugar: string;
  descripcion: string;
  enlace_inscripcion: string | null;
  estado: EstadoPublicacionDb;
};

export type AliadoRow = Auditoria & {
  id: string;
  nombre: string;
  logo_url: string | null;
  sitio_web: string | null;
  orden: number;
  estado: EstadoPublicacionDb;
};

export type DocenteRow = Auditoria & {
  id: string;
  nombre: string;
  cargo: string;
  especialidad: string;
  jornada: string | null;
  correo: string | null;
  foto_url: string | null;
  foto_alt: string | null;
  es_coordinacion: boolean;
  descripcion: string | null;
  horario: string | null;
  /** Número con código de país, solo dígitos (ej. 50495000563). */
  whatsapp: string | null;
  periodo: string | null;
  destacado: boolean;
  orden: number;
  estado: EstadoPublicacionDb;
};

export type MiembroJuntaRow = Auditoria & {
  id: string;
  cargo: string;
  nombre: string;
  anio_carrera: string | null;
  enfoque: string | null;
  periodo: string | null;
  foto_url: string | null;
  destacado: boolean;
  orden: number;
  estado: EstadoPublicacionDb;
};

export type PrincipioRow = Auditoria & {
  id: "mision" | "vision" | "valores";
  titulo: string;
  descripcion: string;
  orden: number;
};

export type DatoCarreraRow = Auditoria & {
  id: string;
  etiqueta: string;
  valor: string;
  orden: number;
};

export type DocumentoRow = Auditoria & {
  id: string;
  clave: string;
  etiqueta: string;
  nombre_archivo: string;
  archivo_url: string;
  detalle: string | null;
};

export type SugerenciaRow = {
  id: string;
  nombre: string | null;
  correo: string | null;
  mensaje: string;
  leida: boolean;
  created_at: string;
};

export type BitacoraRow = {
  id: number;
  tabla: string;
  registro_id: string | null;
  accion: string;
  usuario_id: string | null;
  created_at: string;
};

type OpcionalesAuditoria = keyof Auditoria;

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "13";
  };
  public: {
    Tables: {
      perfiles: Tabla<
        PerfilRow,
        OpcionalesAuditoria | "rol" | "estado" | "ultimo_acceso"
      >;
      contenido_hero: Tabla<
        ContenidoHeroRow,
        | OpcionalesAuditoria
        | "id"
        | "boton_primario_href"
        | "boton_secundario_href"
        | "imagen_url"
        | "imagen_alt"
      >;
      indicadores: Tabla<
        IndicadorRow,
        OpcionalesAuditoria | "id" | "sufijo" | "orden"
      >;
      areas: Tabla<
        AreaRow,
        | OpcionalesAuditoria
        | "id"
        | "titulo_detalle"
        | "etiqueta_lab"
        | "descripcion"
        | "herramientas"
        | "tamano"
        | "imagen_url"
        | "imagen_alt"
        | "pie_foto"
        | "orden"
        | "estado"
      >;
      noticias: Tabla<
        NoticiaRow,
        | OpcionalesAuditoria
        | "id"
        | "resumen"
        | "contenido"
        | "categoria"
        | "fecha_publicacion"
        | "imagen_url"
        | "imagen_alt"
        | "destacada"
        | "estado"
        | "autor_id"
      >;
      eventos: Tabla<
        EventoRow,
        | OpcionalesAuditoria
        | "id"
        | "tipo"
        | "modalidad"
        | "hora"
        | "lugar"
        | "descripcion"
        | "enlace_inscripcion"
        | "estado"
      >;
      aliados: Tabla<
        AliadoRow,
        OpcionalesAuditoria | "id" | "logo_url" | "sitio_web" | "orden" | "estado"
      >;
      docentes: Tabla<
        DocenteRow,
        | OpcionalesAuditoria
        | "id"
        | "cargo"
        | "especialidad"
        | "jornada"
        | "correo"
        | "foto_url"
        | "foto_alt"
        | "es_coordinacion"
        | "descripcion"
        | "horario"
        | "whatsapp"
        | "periodo"
        | "destacado"
        | "orden"
        | "estado"
      >;
      junta_aeicc: Tabla<
        MiembroJuntaRow,
        | OpcionalesAuditoria
        | "id"
        | "anio_carrera"
        | "enfoque"
        | "periodo"
        | "foto_url"
        | "destacado"
        | "orden"
        | "estado"
      >;
      principios: Tabla<PrincipioRow, OpcionalesAuditoria | "orden">;
      datos_carrera: Tabla<DatoCarreraRow, OpcionalesAuditoria | "id" | "orden">;
      documentos: Tabla<DocumentoRow, OpcionalesAuditoria | "id" | "detalle">;
      sugerencias: Tabla<
        SugerenciaRow,
        "id" | "nombre" | "correo" | "leida" | "created_at"
      >;
      bitacora: Tabla<
        BitacoraRow,
        "id" | "registro_id" | "usuario_id" | "created_at"
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      rol_actual: { Args: Record<string, never>; Returns: RolAdminDb | null };
      es_admin: { Args: Record<string, never>; Returns: boolean };
      es_coordinador: { Args: Record<string, never>; Returns: boolean };
      registrar_acceso: { Args: Record<string, never>; Returns: PerfilRow };
    };
    Enums: {
      rol_admin: RolAdminDb;
      estado_usuario: EstadoUsuarioDb;
      estado_publicacion: EstadoPublicacionDb;
      tamano_tarjeta: TamanoTarjetaDb;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
