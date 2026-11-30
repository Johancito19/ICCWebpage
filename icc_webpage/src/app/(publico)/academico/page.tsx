import type { Metadata } from "next";
import Image from "next/image";
import HeroInterior from "@/components/publico/HeroInterior";
import {
  areasLaboratoriosDetalle,
  datosGeneralesCarrera,
  documentoPlanEstudios,
} from "@/data/interiores";

export const metadata: Metadata = {
  title: "Académico y Plan de Estudios | Portal ICC · UNICAH",
  description:
    "Consulta el plan de estudios vigente, datos generales de la carrera y las áreas de especialización y laboratorios de ICC · UNICAH.",
};

export default function AcademicoPage() {
  return (
    <>
      <HeroInterior
        tall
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
        actions={
          <>
            <a className="btn-amarillo pub-hero-action" href="#plan-de-estudios">
              Descargar plan PDF
              <span className="pub-arrow" aria-hidden="true" />
            </a>
            <button className="btn-outline pub-hero-action" type="button">
              Ver admisiones
              <span className="pub-arrow" aria-hidden="true" />
            </button>
          </>
        }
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
                  <p className="pub-pdf-name">{documentoPlanEstudios.archivo}</p>
                  <p className="pub-pdf-meta">{documentoPlanEstudios.detalle}</p>
                </div>
              </div>

              <hr className="pub-int-divider" />

              <a
                className="pub-int-link"
                href={`/${documentoPlanEstudios.archivo}`}
                download={documentoPlanEstudios.archivo}
              >
                Descargar documento oficial
                <span className="pub-arrow" aria-hidden="true" />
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
            {areasLaboratoriosDetalle.map((area) => (
              <li key={area.id}>
                <article className="pub-lab-card">
                  <div className="pub-lab-media">
                    <Image
                      src={area.imagen}
                      alt={area.alt}
                      width={440}
                      height={270}
                      unoptimized
                    />
                  </div>

                  <div className="pub-lab-body">
                    <h3 className="pub-lab-title">{area.titulo}</h3>
                    <p className="pub-lab-desc">{area.descripcion}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
