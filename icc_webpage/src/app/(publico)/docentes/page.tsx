import type { Metadata } from "next";
import HeroInterior from "@/components/publico/HeroInterior";
import { obtenerDocentes } from "@/lib/data/publico";
import { esUrlImagen } from "@/lib/imagenes";

// Se regenera al publicar desde el panel; respaldo cada 5 minutos.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Docentes | Portal ICC · UNICAH",
  description:
    "Conoce a la Coordinación Académica y al claustro docente de la Facultad de Ingeniería en Ciencias de la Computación en UNICAH.",
};

export default async function DocentesPage() {
  const { coordinacion: coordinacionAcademica, claustro: claustroDocentes } =
    await obtenerDocentes();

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
          {coordinacionAcademica && (
            <article className="pub-coord-card" aria-labelledby="coordinacion-nombre">
              <div
                className={
                  esUrlImagen(coordinacionAcademica.fotoUrl)
                    ? "pub-coord-portrait pub-coord-portrait--photo"
                    : "pub-coord-portrait"
                }
              >
                {esUrlImagen(coordinacionAcademica.fotoUrl) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="pub-coord-photo"
                    src={coordinacionAcademica.fotoUrl}
                    alt={coordinacionAcademica.fotoAlt || coordinacionAcademica.nombre}
                  />
                ) : (
                  <>
                    <div className="pub-coord-monogram" aria-hidden="true">
                      {coordinacionAcademica.iniciales}
                    </div>
                    <p className="pub-coord-label">{coordinacionAcademica.etiqueta}</p>
                    <p className="pub-coord-photo-note">Fotografía oficial pendiente</p>
                  </>
                )}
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
                    <p className="pub-coord-hours">{coordinacionAcademica.horario}</p>
                  </div>

                  <a
                    className="pub-int-btn-outline"
                    href={`https://wa.me/${coordinacionAcademica.whatsapp}?text=${encodeURIComponent(
                      "Hola Ing. Jocelynn, me gustaría agendar una asesoría académica de ICC · UNICAH."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Agendar asesoría
                    <span className="pub-arrow" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          )}

          <div>
            <h2 className="pub-int-heading" id="claustro-titulo">
              Claustro de docentes
            </h2>
          </div>

          <ul className="pub-doc-grid">
            {claustroDocentes.map((docente) => {
              const tieneFoto = esUrlImagen(docente.fotoUrl);
              return (
                <li key={docente.id}>
                  <article className="pub-doc-card">
                    <div
                      className={
                        tieneFoto
                          ? "pub-doc-portrait pub-doc-portrait--photo"
                          : "pub-doc-portrait"
                      }
                      aria-hidden={!tieneFoto || undefined}
                    >
                      {tieneFoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className="pub-doc-photo"
                          src={docente.fotoUrl!}
                          alt={docente.fotoAlt || docente.nombre}
                          loading="lazy"
                        />
                      ) : (
                        <>
                          <div className="pub-doc-monogram">{docente.iniciales}</div>
                          <span className="pub-doc-photo-note">Fotografía institucional</span>
                        </>
                      )}
                    </div>

                    <div className="pub-doc-body">
                      <div className="pub-doc-identity">
                        <h3 className="pub-doc-name">{docente.nombre}</h3>
                        <p className="pub-doc-role">{docente.cargo}</p>
                      </div>

                      <p className="pub-doc-spec">{docente.especialidad}</p>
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
