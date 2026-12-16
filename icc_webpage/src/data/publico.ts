export const indicadoresIcc = [
  { nombre: "Estudiantes", valor: "420+" },
  { nombre: "Docentes", valor: "24" },
  { nombre: "Laboratorios", valor: "06" },
  { nombre: "Convenios", valor: "14" },
];

export const areasEspecializacion = [
  {
    titulo: "Desarrollo de software",
    pie: "Foto: programación colaborativa",
    alt: "Dos estudiantes trabajan con código en el laboratorio de computación.",
    archivo: "area-software",
    ancho: 588,
    alto: 416,
    anchoTablet: 704,
  },
  {
    titulo: "Análisis de datos",
    pie: "Foto: análisis de datos en pantalla",
    alt: "Una estudiante consulta gráficos de datos en un monitor.",
    archivo: "area-datos",
    ancho: 282,
    alto: 320,
    anchoTablet: 340,
  },
  {
    titulo: "Redes y Telecomunicaciones",
    pie: "Foto: equipos de redes",
    alt: "Gabinete de equipos de red con paneles y cables de conexión.",
    archivo: "area-redes",
    ancho: 282,
    alto: 320,
    anchoTablet: 340,
  },
];

export interface NoticiaPublica {
  titulo: string;
  resumen: string;
  alt: string;
  archivo: string;
  ancho: number;
  alto: number;
  anchoTablet: number;
  altoMovil: number;
}

export const noticiaDestacada = {
  titulo: "Llevamos años formando profesionales especializados en las ciencias computacionales",
  resumen: "Conoce cómo nuestros estudiantes y egresados impulsan proyectos tecnológicos con impacto real.",
  alt: "Un grupo de estudiantes presenta un proyecto en una computadora portátil.",
  archivo: "noticia-proyecto",
  ancho: 588,
  alto: 352,
  anchoTablet: 704,
  altoMovil: 316,
} satisfies NoticiaPublica;

export const noticiasBreves: NoticiaPublica[] = [
  {
    titulo: "Aprender haciendo",
    resumen: "Proyectos colaborativos en laboratorio que fortalecen la práctica profesional desde los primeros años.",
    alt: "Estudiantes colaboran con sus computadoras en una mesa de trabajo.",
    archivo: "noticia-equipo",
    ancho: 282,
    alto: 136,
    anchoTablet: 340,
    altoMovil: 135,
  },
  {
    titulo: "Conversaciones sobre el futuro",
    resumen: "Encuentros académicos para compartir tendencias, innovación y experiencias en tecnología.",
    alt: "Participantes de un encuentro académico conversan alrededor de una mesa.",
    archivo: "noticia-encuentro",
    ancho: 282,
    alto: 136,
    anchoTablet: 340,
    altoMovil: 134,
  },
];

export const proximosEventos = [
  {
    titulo: "Un primer paso en código",
    fechaIso: "2027-01-20",
    hora: "09:00",
    tipo: "Taller",
    modalidad: "Presencial",
    lugar: "Laboratorio 1",
    descripcion: "Taller introductorio de programación dirigido a estudiantes.",
    enlaceInscripcion: "",
  },
  {
    titulo: "Hablemos de tecnología",
    fechaIso: "2027-02-03",
    hora: "14:00",
    tipo: "Conversatorio",
    modalidad: "Presencial",
    lugar: "Auditorio",
    descripcion: "Conversatorio académico sobre temas actuales de tecnología.",
    enlaceInscripcion: "",
  },
  {
    titulo: "Ideas en comunidad",
    fechaIso: "2027-02-17",
    hora: "10:00",
    tipo: "Encuentro",
    modalidad: "Presencial",
    lugar: "Sala ICC",
    descripcion: "Encuentro para compartir ideas y propuestas de la comunidad académica.",
    enlaceInscripcion: "",
  },
];
