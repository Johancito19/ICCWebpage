export interface MetricaDashboard {
  id: string;
  valor: string;
  etiqueta: string;
  detalle: string;
}

export type TipoEstadoSeccion = "publicado" | "pendiente" | "neutral";

export interface SeccionAdministrable {
  id: string;
  titulo: string;
  subtitulo: string;
  ultimaActualizacion: string;
  estadoTexto: string;
  estadoTipo: TipoEstadoSeccion;
  hrefEditar: string;
}

export const METRICAS_DASHBOARD: MetricaDashboard[] = [
  {
    id: "estudiantes",
    valor: "420",
    etiqueta: "Estudiantes registrados",
    detalle: "Cifra publicada en Home ICC",
  },
  {
    id: "docentes",
    valor: "24",
    etiqueta: "Docentes activos",
    detalle: "4 perfiles actualizados este mes",
  },
  {
    id: "eventos",
    valor: "6",
    etiqueta: "Próximos eventos",
    detalle: "3 en agenda destacada de Home",
  },
];

export const SECCIONES_HOME_ADMIN: SeccionAdministrable[] = [
  {
    id: "hero",
    titulo: "Hero principal y CTA",
    subtitulo: "Construye el futuro desde Honduras",
    ultimaActualizacion: "Hoy, 14:20",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
    hrefEditar: "/admin/hero",
  },
  {
    id: "accesos",
    titulo: "Accesos rápidos (4 cards)",
    subtitulo: "Plan, Docentes, Noticias, Asociación",
    ultimaActualizacion: "18 Nov 2026",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
    hrefEditar: "/admin/hero",
  },
  {
    id: "cifras",
    titulo: "Quiénes somos y Cifras clave",
    subtitulo: "4 indicadores institucionales",
    ultimaActualizacion: "16 Nov 2026",
    estadoTexto: "Pendiente cifras",
    estadoTipo: "pendiente",
    hrefEditar: "/admin/hero",
  },
  {
    id: "areas",
    titulo: "Áreas y laboratorios (3)",
    subtitulo: "Software, Datos, Redes",
    ultimaActualizacion: "15 Nov 2026",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
    hrefEditar: "/admin/areas",
  },
  {
    id: "noticias",
    titulo: "Noticias y Próximos eventos",
    subtitulo: "3 noticias · 3 eventos en agenda",
    ultimaActualizacion: "Hoy, 11:05",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
    hrefEditar: "/admin/noticias",
  },
  {
    id: "vinculacion",
    titulo: "Vinculación y Aliados",
    subtitulo: "6 espacios de logos aliados",
    ultimaActualizacion: "10 Nov 2026",
    estadoTexto: "Faltan logos",
    estadoTipo: "neutral",
    hrefEditar: "/admin/areas",
  },
  {
    id: "asociacion",
    titulo: "Asociación Estudiantil (AEICC)",
    subtitulo: "Junta Directiva 2026",
    ultimaActualizacion: "Hoy, 16:15",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
    hrefEditar: "/admin/asociacion",
  },
];

export interface DatosHeroEditor {
  antetitulo: string;
  subtitulo: string;
  titular: string;
  botonPrimario: string;
  botonSecundario: string;
}

export type ClaveSeccionTexto = "quienes_somos" | "asociacion";

export interface TextoSeccion {
  titulo: string;
  subtitulo: string;
  descripcion: string;
}

export const TEXTOS_SECCION_INICIALES: Record<ClaveSeccionTexto, TextoSeccion> = {
  quienes_somos: {
    titulo: "Estudia con gente que también quiere construir.",
    subtitulo: "Facultad de Ingeniería en Ciencias de la Computación",
    descripcion:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo eget magna fermentum iaculis. Aenean euismod, nibh in facilisis viverra, lorem ipsum dolor sit amet.",
  },
  asociacion: {
    titulo: "Una comunidad organizada por estudiantes, para estudiantes.",
    subtitulo: "Asociación de Estudiantes de ICC (AEICC)",
    descripcion:
      "Somos el puente entre el estudiantado y la Coordinación de Facultad. Gestionamos espacios de aprendizaje extracurricular, tutorías de apoyo para primer ingreso, hackathons anuales y proyectos de impacto comunitario.",
  },
};

export interface DatosCifrasEditor {
  estudiantes: string;
  docentes: string;
  laboratorios: string;
  convenios: string;
}

export interface DatosFotografiaPortada {
  nombreArchivo: string;
  dimensiones: string;
  textoAlternativo: string;
}

export const HERO_EDITOR_INICIAL: DatosHeroEditor = {
  antetitulo: "Ingeniería en Ciencias de la Computación",
  subtitulo: "Programa, conecta y construye en UNICAH.",
  titular: "Construye el futuro desde Honduras",
  botonPrimario: "Conoce ICC",
  botonSecundario: "Ver plan de estudio",
};

export const CIFRAS_EDITOR_INICIAL: DatosCifrasEditor = {
  estudiantes: "420",
  docentes: "24",
  laboratorios: "06",
  convenios: "14",
};

export const FOTO_PORTADA_INICIAL: DatosFotografiaPortada = {
  nombreArchivo: "estudiantes-tecnologia-unicah.jpg",
  dimensiones: "1440×800 px",
  textoAlternativo:
    "Estudiantes de Ingeniería en Ciencias de la Computación en laboratorio UNICAH",
};

export interface PerfilDocenteAdmin {
  id: string;
  nombreCargo: string;
  especialidadJornada: string;
  periodo: string;
  estadoTexto: string;
  estadoTipo: TipoEstadoSeccion;
  esCoordinacion?: boolean;
  correo?: string;
  whatsapp?: string;
  horario?: string;
  descripcion?: string;
  fotoUrl?: string;
  fotoAlt?: string;
}

export interface DocumentoPlanEstudios {
  etiqueta: string;
  nombreArchivo: string;
  detalle: string;
}

export const PERFILES_DOCENTES_ADMIN: PerfilDocenteAdmin[] = [
  {
    id: "doc-1",
    nombreCargo: "Ing. Jocelynn Andrade · Coordinadora Académica ICC",
    especialidadJornada:
      "Ingeniería de Software y Arquitectura Web · Tiempo completo",
    periodo: "Activo · 2026",
    estadoTexto: "Destacada",
    estadoTipo: "publicado",
    esCoordinacion: true,
    correo: "coordinacion.icc@unicah.edu",
    whatsapp: "50495000563",
    horario: "Edificio de Ingenierías · Atención Lunes a Viernes, 08:00 – 17:00",
    descripcion:
      "Responsable de la dirección académica, actualización del plan de estudios y acompañamiento a estudiantes y docentes.",
  },
  {
    id: "doc-2",
    nombreCargo: "M.Sc. María José López · Docente Investigadora",
    especialidadJornada:
      "Ciencia de Datos e Inteligencia Artificial · Tiempo completo",
    periodo: "Activo · 2026",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
  },
  {
    id: "doc-3",
    nombreCargo: "Ing. Carlos Alberto Mejía · Especialista en Redes",
    especialidadJornada:
      "Redes, Ciberseguridad y Telecomunicaciones · Hora clase",
    periodo: "Activo · 2026",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
  },
  {
    id: "doc-4",
    nombreCargo: "M.Sc. Ana Lucía Rodríguez · Docente de Sistemas",
    especialidadJornada:
      "Bases de Datos y Gestión de Proyectos · Pendiente foto oficial",
    periodo: "Nuevo · 2026",
    estadoTexto: "Borrador",
    estadoTipo: "neutral",
  },
];

export const PLAN_ESTUDIOS_VIGENTE: DocumentoPlanEstudios = {
  etiqueta: "Documento PDF Oficial",
  nombreArchivo: "plan-estudios-icc-unicah.pdf",
  detalle: "Versión 2026 · 2.4 MB · Descarga pública",
};

export interface MiembroJuntaAdmin {
  id: string;
  iniciales: string;
  cargo: string;
  nombre: string;
  anioCarrera: string;
  enfoque: string;
  periodo: string;
  fotografia: string;
  fotoPreviewUrl?: string;
  estadoTexto: string;
  estadoTipo: TipoEstadoSeccion;
}

export const JUNTA_AEICC_ADMIN: MiembroJuntaAdmin[] = [
  {
    id: "aeicc-1",
    iniciales: "SH",
    cargo: "Presidencia",
    nombre: "Sofía Alejandra Herrera",
    anioCarrera: "4.° año",
    enfoque: "Ingeniería de Software",
    periodo: "Período 2026",
    fotografia: "sofia-herrera-aeicc.jpg",
    estadoTexto: "Destacada",
    estadoTipo: "publicado",
  },
  {
    id: "aeicc-2",
    iniciales: "DZ",
    cargo: "Vicepresidencia",
    nombre: "Diego Alejandro Zelaya",
    anioCarrera: "4.° año",
    enfoque: "Ciencia de Datos e IA",
    periodo: "Período 2026",
    fotografia: "diego-zelaya-aeicc.jpg",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
  },
  {
    id: "aeicc-3",
    iniciales: "VP",
    cargo: "Secretaría General",
    nombre: "Valeria Michelle Pineda",
    anioCarrera: "3.° año",
    enfoque: "Desarrollo Web y UX",
    periodo: "Período 2026",
    fotografia: "valeria-pineda-aeicc.jpg",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
  },
  {
    id: "aeicc-4",
    iniciales: "MF",
    cargo: "Tesorería y Logística",
    nombre: "Mateo Sebastián Flores",
    anioCarrera: "3.° año",
    enfoque: "Redes y Ciberseguridad",
    periodo: "Período 2026",
    fotografia: "mateo-flores-aeicc.jpg",
    estadoTexto: "Publicado",
    estadoTipo: "publicado",
  },
  {
    id: "aeicc-5",
    iniciales: "AM",
    cargo: "Vocalía Académica y Tutorías",
    nombre: "Andrés Felipe Morales",
    anioCarrera: "2.° año",
    enfoque: "Algoritmos y Programación Competitiva",
    periodo: "Período 2026",
    fotografia: "Sin fotografía asignada",
    estadoTexto: "Borrador",
    estadoTipo: "neutral",
  },
];
