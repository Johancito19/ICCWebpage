import type { Metadata } from "next";
import HeroInterior from "@/components/publico/HeroInterior";
import JsonLd from "@/components/publico/JsonLd";
import { obtenerDocentes } from "@/lib/data/publico";
import { conBase, esUrlImagen } from "@/lib/imagenes";
import { esquemaClaustroDocentes } from "@/lib/jsonld";
import { construirMetadataPagina } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = construirMetadataPagina({
  titulo: "Claustro Docente y Coordinación Académica",
  descripcion:
    "Conoce a la Coordinación Académica y al claustro de catedráticos especialistas en ingeniería de software, inteligencia artificial y redes en ICC · UNICAH.",
  ruta: "/docentes",
  imagenOg: "/img/publico/noticia-proyecto.webp",
  imagenAlt:
    "Coordinación Académica y claustro docente de Ingeniería en Ciencias de la Computación UNICAH",
  palabrasClave: [
    "docentes Ingeniería en Ciencias de la Computación UNICAH",
    "coordinación académica ICC UNICAH",
    "catedráticos computación UNICAH",
  ],
});

export default async function DocentesPage() {
  const { coordinacion: coordinacionAcademica, claustro: claustroDocentes } =
    await obtenerDocentes();

  return (
    <>
      <JsonLd
        data={esquemaClaustroDocentes(coordinacionAcademica, claustroDocentes)}
      />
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
                  <img
                    className="pub-coord-photo"
                    src={conBase(coordinacionAcademica.fotoUrl)}
                    alt={coordinacionAcademica.fotoAlt || coordinacionAcademica.nombre}
                    width={360}
                    height={360}
                    decoding="async"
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

                  {coordinacionAcademica.whatsapp && (
                    <a
                      className="pub-int-btn-outline"
                      href={`https://wa.me/${coordinacionAcademica.whatsapp}?text=${encodeURIComponent(
                        `Hola ${coordinacionAcademica.nombre}, me gustaría agendar una asesoría académica de ICC · UNICAH.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-seo-evento="contacto_coordinacion"
                      data-seo-ubicacion="docentes_whatsapp_asesoria"
                      data-seo-etiqueta={coordinacionAcademica.nombre}
                    >
                      Agendar asesoría
                    </a>
                  )}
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
                        <img
                          className="pub-doc-photo"
                          src={conBase(docente.fotoUrl!)}
                          alt={docente.fotoAlt || docente.nombre}
                          width={380}
                          height={210}
                          loading="lazy"
                          decoding="async"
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
