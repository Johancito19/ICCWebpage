import type { Metadata } from "next";
import HeroInterior from "@/components/publico/HeroInterior";
import { claustroDocentes, coordinacionAcademica } from "@/data/interiores";

export const metadata: Metadata = {
  title: "Docentes | Portal ICC · UNICAH",
  description:
    "Conoce a la Coordinación Académica y al claustro docente de la Facultad de Ingeniería en Ciencias de la Computación en UNICAH.",
};

export default function DocentesPage() {
  return (
    <>
      <HeroInterior
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Docentes" },
        ]}
        title={
          <>
            Docentes que forman
            <br />
            con práctica y criterio.
          </>
        }
        subtitle="Profesionales activos en ingeniería de software, ciencia de datos, redes y gestión tecnológica que guían tu formación en UNICAH."
        backgroundImage="/img/publico/noticia-proyecto.webp"
      />

      <section className="pub-section" aria-labelledby="claustro-titulo">
        <div className="pub-container pub-doc-stack">
          <article className="pub-coord-card" aria-labelledby="coordinacion-nombre">
            <div className="pub-coord-portrait">
              <div className="pub-coord-monogram" aria-hidden="true">
                {coordinacionAcademica.iniciales}
              </div>
              <p className="pub-coord-label">{coordinacionAcademica.etiqueta}</p>
              <p className="pub-coord-photo-note">Fotografía oficial pendiente</p>
            </div>

            <div className="pub-coord-body">
              <div className="pub-coord-identity">
                <h2 className="pub-int-heading" id="coordinacion-nombre">
                  {coordinacionAcademica.nombre}
                </h2>
                <p className="pub-coord-role">{coordinacionAcademica.cargo}</p>
              </div>

              <p className="pub-coord-desc">{coordinacionAcademica.descripcion}</p>

              <hr className="pub-int-divider" />

              <div className="pub-coord-footer">
                <div className="pub-coord-meta">
                  <a
                    className="pub-coord-email"
                    href={`mailto:${coordinacionAcademica.correo}`}
                  >
                    {coordinacionAcademica.correo}
                  </a>
                  <p className="pub-coord-hours">{coordinacionAcademica.horario}</p>
                </div>

                <a
                  className="pub-int-btn-outline"
                  href={`mailto:${coordinacionAcademica.correo}?subject=Solicitud%20de%20asesor%C3%ADa%20ICC`}
                >
                  Agendar asesoría
                  <span className="pub-arrow" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          <div>
            <h2 className="pub-int-heading" id="claustro-titulo">
              Claustro de docentes
            </h2>
          </div>

          <ul className="pub-doc-grid">
            {claustroDocentes.map((docente) => (
              <li key={docente.id}>
                <article className="pub-doc-card">
                  <div className="pub-doc-portrait" aria-hidden="true">
                    <div className="pub-doc-monogram">{docente.iniciales}</div>
                    <span className="pub-doc-photo-note">Fotografía institucional</span>
                  </div>

                  <div className="pub-doc-body">
                    <div className="pub-doc-identity">
                      <h3 className="pub-doc-name">{docente.nombre}</h3>
                      <p className="pub-doc-role">{docente.cargo}</p>
                    </div>

                    <p className="pub-doc-spec">{docente.especialidad}</p>

                    <a
                      className="pub-doc-contact"
                      href={`mailto:${docente.correo}`}
                      aria-label={`Enviar correo a ${docente.nombre}`}
                    >
                      <span className="pub-doc-contact-left">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="M3 7l9 6 9-6" />
                        </svg>
                        <span>{docente.correo}</span>
                      </span>
                      <span className="pub-arrow" aria-hidden="true" />
                    </a>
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
