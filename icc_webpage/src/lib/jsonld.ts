import type {
  AreaLaboratorioDetalle,
  CoordinacionAcademica,
  MiembroJuntaAeicc,
  PerfilDocentePublico,
} from "@/data/interiores";
import type {
  ActualidadDatos,
  DocumentoPublico,
} from "@/lib/data/publico";
import { esUrlImagen } from "@/lib/imagenes";
import { SITIO_SEO, urlAbsoluta } from "@/lib/seo";

function resolverUrlRecurso(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return urlAbsoluta(url);
}

export function idOrganizacion(): string {
  return `${urlAbsoluta("/")}#organizacion`;
}

/** Esquema global de la Facultad y Sitio Web (Organization + CollegeOrUniversity + WebSite). */
export function esquemaGlobalSitio(): Record<string, unknown> {
  const orgId = idOrganizacion();
  const base = urlAbsoluta("/");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["EducationalOrganization", "CollegeOrUniversity"],
        "@id": orgId,
        name: `${SITIO_SEO.nombreFacultad} · ${SITIO_SEO.siglasUniversidad}`,
        alternateName: [SITIO_SEO.nombreCorto, "Facultad ICC UNICAH"],
        url: base,
        logo: {
          "@type": "ImageObject",
          url: urlAbsoluta("/img/shared/logo-icc.png"),
          width: 500,
          height: 500,
        },
        image: urlAbsoluta("/img/publico/hero-icc.webp"),
        email: SITIO_SEO.correoContacto,
        telephone: SITIO_SEO.telefonoContacto,
        address: {
          "@type": "PostalAddress",
          addressCountry: SITIO_SEO.pais,
        },
        parentOrganization: {
          "@type": "CollegeOrUniversity",
          name: SITIO_SEO.universidad,
          alternateName: SITIO_SEO.siglasUniversidad,
        },
        sameAs: [...SITIO_SEO.redesSociales],
      },
      {
        "@type": "WebSite",
        "@id": `${base}#sitio`,
        url: base,
        name: `${SITIO_SEO.nombreFacultad} (${SITIO_SEO.nombreCorto})`,
        inLanguage: SITIO_SEO.idioma,
        publisher: { "@id": orgId },
      },
    ],
  };
}

/** Esquema BreadcrumbList para las rutas interiores. */
export function esquemaBreadcrumbs(
  items: ReadonlyArray<{ label: string; href?: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: urlAbsoluta(item.href) } : {}),
    })),
  };
}

/** Esquema de Noticias (NewsArticle) y Próximos Eventos (Event) publicados en Home. */
export function esquemaActualidadHome(
  actualidad: ActualidadDatos
): Record<string, unknown> | null {
  const orgId = idOrganizacion();
  const noticias = [
    ...(actualidad.destacada ? [actualidad.destacada] : []),
    ...actualidad.breves,
  ];

  const nodosNoticias = noticias.map((n) => ({
    "@type": "NewsArticle",
    headline: n.titulo,
    description: n.resumen,
    image: [resolverUrlRecurso(n.imagen)],
    ...(n.fechaIso ? { datePublished: n.fechaIso } : {}),
    inLanguage: SITIO_SEO.idioma,
    author: { "@id": orgId },
    publisher: { "@id": orgId },
    mainEntityOfPage: urlAbsoluta("/"),
  }));

  const nodosEventos = actualidad.eventos
    .filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.fechaIso))
    .map((e) => {
      const mod = e.modalidad.toLowerCase();
      const esVirtual = mod.includes("virtual") || mod.includes("línea") || mod.includes("online");
      const esHibrido = mod.includes("híbrid") || mod.includes("hibrid") || mod.includes("mixt");
      const horaInicio = /^\d{2}:\d{2}$/.test(e.hora) ? e.hora : "09:00";

      const attendanceMode = esHibrido
        ? "https://schema.org/MixedEventAttendanceMode"
        : esVirtual
          ? "https://schema.org/OnlineEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode";

      const esUrlLugar = /^https?:\/\//i.test(e.lugar);
      const location =
        esVirtual && esUrlLugar
          ? { "@type": "VirtualLocation", url: e.lugar }
          : {
              "@type": "Place",
              name: e.lugar || "Campus UNICAH",
              address: {
                "@type": "PostalAddress",
                addressCountry: SITIO_SEO.pais,
              },
            };

      return {
        "@type": "Event",
        name: e.titulo,
        description:
          e.descripcion || `${e.tipo} organizado por ${SITIO_SEO.nombreCorto}.`,
        startDate: `${e.fechaIso}T${horaInicio}:00-06:00`,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: attendanceMode,
        location,
        organizer: { "@id": orgId },
        ...(e.enlaceInscripcion && /^https?:\/\//i.test(e.enlaceInscripcion)
          ? { url: e.enlaceInscripcion }
          : {}),
      };
    });

  const grafo = [...nodosNoticias, ...nodosEventos];
  if (grafo.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@graph": grafo,
  };
}

/** Esquema del Programa Académico, Plan de Estudios PDF y Áreas de Especialización (/academico). */
export function esquemaProgramaAcademico(
  plan: DocumentoPublico,
  areas: ReadonlyArray<AreaLaboratorioDetalle>
): Record<string, unknown> {
  const orgId = idOrganizacion();
  const urlAcademico = urlAbsoluta("/academico");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOccupationalProgram",
        "@id": `${urlAcademico}#programa`,
        name: "Ingeniería en Ciencias de la Computación",
        description:
          "Carrera universitaria de pregrado enfocada en ingeniería de software, ciencia de datos, inteligencia artificial, redes y telecomunicaciones en UNICAH.",
        url: urlAcademico,
        timeToComplete: "P4Y",
        numberOfCredits: "12 períodos académicos",
        educationalProgramMode: "full-time",
        educationalCredentialAwarded:
          "Ingeniero en Ciencias de la Computación",
        provider: { "@id": orgId },
        subjectOf: {
          "@type": "DigitalDocument",
          name: `Plan de Estudios Oficial · ${plan.nombreArchivo}`,
          description: plan.detalle,
          url: resolverUrlRecurso(plan.url),
          encodingFormat: "application/pdf",
          inLanguage: SITIO_SEO.idioma,
        },
        hasCourse: areas.map((area) => ({
          "@type": "Course",
          name: area.titulo,
          description: area.descripcion,
          provider: { "@id": orgId },
          image: resolverUrlRecurso(area.imagen),
        })),
      },
    ],
  };
}

/** Esquema del Claustro Docente y Coordinación Académica (/docentes). */
export function esquemaClaustroDocentes(
  coordinacion: CoordinacionAcademica | null,
  claustro: ReadonlyArray<PerfilDocentePublico>
): Record<string, unknown> {
  const orgId = idOrganizacion();

  const personas = [
    ...(coordinacion
      ? [
          {
            "@type": "Person",
            name: coordinacion.nombre,
            jobTitle: coordinacion.cargo,
            description: coordinacion.descripcion,
            worksFor: { "@id": orgId },
            ...(esUrlImagen(coordinacion.fotoUrl)
              ? { image: resolverUrlRecurso(coordinacion.fotoUrl) }
              : {}),
          },
        ]
      : []),
    ...claustro.map((doc) => ({
      "@type": "Person",
      name: doc.nombre,
      jobTitle: doc.cargo,
      description: doc.especialidad,
      worksFor: { "@id": orgId },
      ...(esUrlImagen(doc.fotoUrl)
        ? { image: resolverUrlRecurso(doc.fotoUrl) }
        : {}),
    })),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Claustro Docente · Ingeniería en Ciencias de la Computación UNICAH",
    numberOfItems: personas.length,
    itemListElement: personas.map((persona, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: persona,
    })),
  };
}

/** Esquema de la Asociación de Estudiantes AEICC y su Junta Directiva (/asociacion). */
export function esquemaAsociacionEstudiantil(
  junta: ReadonlyArray<MiembroJuntaAeicc>,
  descripcion: string
): Record<string, unknown> {
  const orgId = idOrganizacion();

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Asociación de Estudiantes de Ingeniería en Ciencias de la Computación (AEICC)",
    alternateName: "AEICC · UNICAH",
    url: urlAbsoluta("/asociacion"),
    description: descripcion,
    parentOrganization: { "@id": orgId },
    member: junta.map((m) => ({
      "@type": "OrganizationRole",
      roleName: m.cargo,
      member: {
        "@type": "Person",
        name: m.nombre,
        description: m.detalle,
        ...(esUrlImagen(m.fotoUrl)
          ? { image: resolverUrlRecurso(m.fotoUrl) }
          : {}),
      },
    })),
  };
}
