import type { Metadata } from "next";
import Image from "next/image";
import HeroInterior from "@/components/publico/HeroInterior";
import JsonLd from "@/components/publico/JsonLd";
import { conBase, fuentesImagen } from "@/lib/imagenes";
import {
  obtenerAreasDetalle,
  obtenerDatosCarrera,
  obtenerPlanEstudios,
} from "@/lib/data/publico";
import { esquemaProgramaAcademico } from "@/lib/jsonld";
import { construirMetadataPagina } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = construirMetadataPagina({
  titulo: "Plan de Estudios y Laboratorios",
  descripcion:
    "Descarga el pensum y plan de estudios oficial de Ingeniería en Ciencias de la Computación en UNICAH. Laboratorios de software, ciencia de datos, IA y redes.",
  ruta: "/academico",
  imagenOg: "/img/publico/area-software.webp",
  imagenAlt:
    "Estudiantes desarrollando software en los laboratorios de ICC · UNICAH",
  palabrasClave: [
    "plan de estudios Ingeniería en Ciencias de la Computación UNICAH",
    "pensum ICC UNICAH PDF",
    "laboratorios de computación UNICAH",
    "desarrollo de software ciencia de datos redes",
  ],
});

export default async function AcademicoPage() {
  const [areasLaboratoriosDetalle, datosGeneralesCarrera, plan] = await Promise.all([
    obtenerAreasDetalle(),
    obtenerDatosCarrera(),
    obtenerPlanEstudios(),
  ]);
  return (
    <>
      <JsonLd
        data={esquemaProgramaAcademico(plan, areasLaboratoriosDetalle)}
      />
      <HeroInterior
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Académico" },
        ]}
        title={
          <>
            Plan de estudios y áreas
            <br />
            de especialización.
          </>
        }
        subtitle="Una ruta diseñada para dominar los fundamentos de las ciencias computacionales y construir sistemas reales desde los primeros períodos."
        backgroundImage="/img/publico/area-software.webp"
      />

      <section
        className="pub-section"
        id="plan-de-estudios"
        aria-labelledby="plan-titulo"
      >
        <div className="pub-container">
          <div className="pub-plan-header">
            <div className="pub-plan-intro">
              <h2 className="pub-int-heading" id="plan-titulo">
                Explora tu ruta académica
              </h2>
              <p className="pub-int-lead">
                Asignaturas estructuradas por ejes formativos que combinan teoría
                rigurosa, laboratorios prácticos y proyectos integradores.
              </p>
            </div>

            <aside className="pub-pdf-card" aria-label="Documento oficial del plan de estudios">
              <div className="pub-pdf-top">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
                  <path d="M14 2v6h6M8 13h8M8 17h5" />
                </svg>
                <div>
                  <p className="pub-pdf-name">{plan.nombreArchivo}</p>
                  <p className="pub-pdf-meta">{plan.detalle}</p>
                </div>
              </div>

              <hr className="pub-int-divider" />

              <a
                className="pub-int-link"
                href={conBase(plan.url)}
                download={plan.nombreArchivo}
                data-seo-evento="descarga_plan_estudios"
                data-seo-ubicacion="academico_tarjeta_pdf"
                data-seo-etiqueta={plan.nombreArchivo}
              >
                Descargar documento oficial
              </a>
            </aside>
          </div>

          <dl className="pub-specs-grid">
            {datosGeneralesCarrera.map(({ etiqueta, valor }) => (
              <div className="pub-spec-card" key={etiqueta}>
                <dt>{etiqueta}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        className="pub-section pub-section--surface"
        id="areas-laboratorios"
        aria-labelledby="areas-labs-titulo"
      >
        <div className="pub-container">
          <div className="pub-labs-head">
            <h2 className="pub-int-heading" id="areas-labs-titulo">
              Espacios equipados para diseñar, probar y desplegar.
            </h2>
          </div>

          <ul className="pub-labs-list">
            {areasLaboratoriosDetalle.map((area) => {
              const fuentes = fuentesImagen(area.imagen);
              return (
                <li key={area.id} id={`area-${area.id}`}>
                  <article className="pub-lab-card">
                    <div className="pub-lab-media">
                      <picture>
                        {fuentes.esResponsiva && (
                          <>
                            <source media="(width < 40rem)" srcSet={fuentes.movil} />
                            <source media="(width < 64rem)" srcSet={fuentes.tablet} />
                          </>
                        )}
                        <Image
                          src={fuentes.escritorio}
                          alt={area.alt}
                          width={440}
                          height={270}
                          loading="lazy"
                          decoding="async"
                          unoptimized
                        />
                      </picture>
                    </div>

                    <div className="pub-lab-body">
                      <h3 className="pub-lab-title">{area.titulo}</h3>
                      <p className="pub-lab-desc">{area.descripcion}</p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
