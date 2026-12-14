export interface PerfilDocentePublico {
  id: string;
  iniciales: string;
  nombre: string;
  cargo: string;
  especialidad: string;
  correo: string;
  fotoUrl?: string | null;
  fotoAlt?: string;
}

export interface CoordinacionAcademica {
  iniciales: string;
  etiqueta: string;
  nombre: string;
  cargo: string;
  descripcion: string;
  correo: string;
  whatsapp: string;
  horario: string;
  fotoUrl?: string | null;
  fotoAlt?: string;
}

export const coordinacionAcademica: CoordinacionAcademica = {
  iniciales: "JA",
  etiqueta: "Coordinación Académica ICC",
  nombre: "Ing. Jocelynn Andrade",
  cargo: "Coordinadora Académica · Ingeniería en Ciencias de la Computación",
  descripcion:
    "Responsable de la dirección académica, actualización del plan de estudios y acompañamiento a estudiantes y docentes. Especialista en ingeniería de software y arquitectura web.",
  correo: "coordinacion.icc@unicah.edu",
  whatsapp: "50495000563",
  horario: "Edificio de Ingenierías · Atención Lunes a Viernes, 08:00 – 17:00",
};

export const claustroDocentes: ReadonlyArray<PerfilDocentePublico> = [
  {
    id: "doc-1",
    iniciales: "ML",
    nombre: "M.Sc. María José López",
    cargo: "Docente Investigadora",
    especialidad: "Ciencia de Datos, Inteligencia Artificial y Analítica Aplicada.",
    correo: "maria.lopez@unicah.edu",
  },
  {
    id: "doc-2",
    iniciales: "CM",
    nombre: "Ing. Carlos Alberto Mejía",
    cargo: "Especialista en Redes",
    especialidad: "Redes, Ciberseguridad, Infraestructura y Telecomunicaciones.",
    correo: "carlos.mejia@unicah.edu",
  },
  {
    id: "doc-3",
    iniciales: "AR",
    nombre: "M.Sc. Ana Lucía Rodríguez",
    cargo: "Docente de Sistemas",
    especialidad: "Bases de Datos Avanzadas, Modelado y Gestión de Proyectos.",
    correo: "ana.rodriguez@unicah.edu",
  },
  {
    id: "doc-4",
    iniciales: "RP",
    nombre: "Ing. Roberto Eduardo Paz",
    cargo: "Docente de Software",
    especialidad: "Arquitectura Cloud, Microservicios y Desarrollo Móvil.",
    correo: "roberto.paz@unicah.edu",
  },
  {
    id: "doc-5",
    iniciales: "GS",
    nombre: "M.Sc. Gabriela Fernanda Suazo",
    cargo: "Docente Investigadora",
    especialidad: "Ingeniería de Software, Calidad y Diseño de Experiencia.",
    correo: "gabriela.suazo@unicah.edu",
  },
  {
    id: "doc-6",
    iniciales: "FC",
    nombre: "Ing. Fernando Javier Castro",
    cargo: "Especialista en Sistemas",
    especialidad: "Sistemas Operativos, Linux, Contenedores y DevOps.",
    correo: "fernando.castro@unicah.edu",
  },
];

export interface MiembroJuntaAeicc {
  cargo: string;
  nombre: string;
  detalle: string;
  fotoUrl?: string | null;
}

export const juntaDirectivaAeicc: ReadonlyArray<MiembroJuntaAeicc> = [
  {
    cargo: "Presidencia",
    nombre: "Sofía Alejandra Herrera",
    detalle: "4.° año · Ingeniería de Software",
  },
  {
    cargo: "Vicepresidencia",
    nombre: "Diego Alejandro Zelaya",
    detalle: "4.° año · Ciencia de Datos e IA",
  },
  {
    cargo: "Secretaría General",
    nombre: "Valeria Michelle Pineda",
    detalle: "3.° año · Desarrollo Web y UX",
  },
  {
    cargo: "Tesorería y Logística",
    nombre: "Mateo Sebastián Flores",
    detalle: "3.° año · Redes y Ciberseguridad",
  },
];

export interface DatoCarrera {
  etiqueta: string;
  valor: string;
}

export const datosGeneralesCarrera: ReadonlyArray<DatoCarrera> = [
  {
    etiqueta: "Grado académico",
    valor: "Ingeniería en Ciencias de la Computación",
  },
  {
    etiqueta: "Duración estimada",
    valor: "4 años · 12 períodos",
  },
  {
    etiqueta: "Modalidad",
    valor: "Presencial · Campus UNICAH",
  },
  {
    etiqueta: "Plan vigente",
    valor: "Edición oficial 2026",
  },
];

export const documentoPlanEstudios = {
  archivo: "plan-estudios-icc-unicah.pdf",
  detalle: "Versión 2026 · 1.5 MB · Descarga pública",
};

export interface AreaLaboratorioDetalle {
  id: string;
  etiquetaLab: string;
  titulo: string;
  descripcion: string;
  herramientas: ReadonlyArray<string>;
  imagen: string;
  alt: string;
}

export const areasLaboratoriosDetalle: ReadonlyArray<AreaLaboratorioDetalle> = [
  {
    id: "software",
    etiquetaLab: "Laboratorios 1 y 2",
    titulo: "Desarrollo de software",
    descripcion:
      "Espacios enfocados en programación colaborativa, ingeniería de software moderna, desarrollo web y móvil, pruebas automatizadas y despliegues en la nube.",
    herramientas: ["Arquitectura Web", "Git y CI/CD", "Desarrollo Móvil"],
    imagen: "/img/publico/area-software.webp",
    alt: "Dos estudiantes trabajan con código en el laboratorio de computación.",
  },
  {
    id: "datos",
    etiquetaLab: "Laboratorio de Analítica",
    titulo: "Análisis de datos e Inteligencia Artificial",
    descripcion:
      "Entorno dedicado al procesamiento, modelado y visualización de datos, diseño de bases de datos a escala y entrenamiento de modelos predictivos.",
    herramientas: ["Python y SQL", "Machine Learning", "Visualización"],
    imagen: "/img/publico/area-datos.webp",
    alt: "Una estudiante consulta gráficos de datos en un monitor.",
  },
  {
    id: "redes",
    etiquetaLab: "Laboratorio de Infraestructura",
    titulo: "Redes y Telecomunicaciones",
    descripcion:
      "Equipamiento físico de conmutación, enrutamiento, servidores Linux y entornos controlados para prácticas de ciberseguridad y administración de red.",
    herramientas: ["Routing y Switching", "Linux y Servidores", "Ciberseguridad"],
    imagen: "/img/publico/area-redes.webp",
    alt: "Gabinete de equipos de red con paneles y cables de conexión.",
  },
];

export interface PrincipioInstitucional {
  id: "mision" | "vision" | "valores";
  titulo: string;
  descripcion: string;
}

export const principiosInstitucionales: ReadonlyArray<PrincipioInstitucional> = [
  {
    id: "mision",
    titulo: "Misión",
    descripcion:
      "Formar profesionales en ciencias de la computación con sólido rigor científico, valores éticos y capacidad para diseñar soluciones tecnológicas que impulsen el desarrollo del país.",
  },
  {
    id: "vision",
    titulo: "Visión",
    descripcion:
      "Consolidarnos como la facultad referente en ingeniería de software, análisis de datos e infraestructura tecnológica en Honduras y la región centroamericana.",
  },
  {
    id: "valores",
    titulo: "Valores",
    descripcion:
      "Rigor técnico, integridad ética, espíritu de servicio, trabajo colaborativo y aprendizaje continuo frente a una industria en evolución constante.",
  },
];

export const indicadoresNosotros = [
  { nombre: "Estudiantes", valor: "420+" },
  { nombre: "Docentes", valor: "24" },
  { nombre: "Laboratorios", valor: "06" },
  { nombre: "Convenios", valor: "14" },
];
