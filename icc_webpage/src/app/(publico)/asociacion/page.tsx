import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroInterior from "@/components/publico/HeroInterior";
import JsonLd from "@/components/publico/JsonLd";
import { conBase, esUrlImagen, fuentesImagen } from "@/lib/imagenes";
import { obtenerJuntaAeicc, obtenerTextoSeccion } from "@/lib/data/publico";
import { esquemaAsociacionEstudiantil } from "@/lib/jsonld";
import { construirMetadataPagina } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = construirMetadataPagina({
  titulo: "Asociación de Estudiantes (AEICC)",
  descripcion:
    "Conoce la Asociación de Estudiantes de Ingeniería en Ciencias de la Computación (AEICC), su Junta Directiva vigente, tutorías, hackathons y vida estudiantil.",
  ruta: "/asociacion",
  imagenOg: "/img/publico/noticia-equipo.webp",
  imagenAlt:
    "Asociación de Estudiantes de Ingeniería en Ciencias de la Computación AEICC · UNICAH",
  palabrasClave: [
    "AEICC UNICAH",
    "Asociación de Estudiantes Ingeniería en Ciencias de la Computación",
    "vida estudiantil computación UNICAH",
  ],
});

export default async function AsociacionPage() {
  const [juntaDirectivaAeicc, presentacion] = await Promise.all([
    obtenerJuntaAeicc(),
    obtenerTextoSeccion("asociacion"),
  ]);

  return (
    <>
      <JsonLd
        data={esquemaAsociacionEstudiantil(
          juntaDirectivaAeicc,
          presentacion.descripcion
        )}
      />
      <HeroInterior
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Asociación" },
        ]}
        title={
          <>
            Unión, iniciativa y
            <br />
            representación estudiantil.
          </>
        }
        subtitle="La Asociación de Estudiantes de Ingeniería en Ciencias de la Computación impulsa comunidad, liderazgo técnico y acompañamiento entre pares."
        backgroundImage="/img/publico/quienes-somos.webp"
      />

      <section className="pub-section" aria-labelledby="mision-aeicc-titulo">
        <div className="pub-container pub-editorial-split">
          <figure className="pub-editorial-figure">
            <picture>
              <source
                media="(width < 40rem)"
                srcSet={fuentesImagen("/img/publico/noticia-equipo.webp").movil}
                width={346}
                height={240}
              />
              <source
                media="(width < 64rem)"
                srcSet={fuentesImagen("/img/publico/noticia-equipo.webp").tablet}
                width={704}
                height={420}
              />
              <Image
                src={conBase("/img/publico/noticia-equipo.webp")}
                alt="Estudiantes colaboran con sus computadoras en jornadas de trabajo en equipo."
                width={588}
                height={420}
                loading="lazy"
                decoding="async"
                unoptimized
              />
            </picture>
            <figcaption>
              Estudiantes organizando talleres y actividades colaborativas en UNICAH
            </figcaption>
          </figure>

          <div className="pub-editorial-copy">
            <h2 className="pub-int-heading" id="mision-aeicc-titulo">
              {presentacion.titulo}
            </h2>
            {presentacion.subtitulo && (
              <p className="pub-editorial-sub">{presentacion.subtitulo}</p>
            )}
            <p className="pub-texto-editable">{presentacion.descripcion}</p>

            <hr className="pub-int-divider" />

            <Link
              className="pub-int-link"
              href="/#voz-estudiantil"
              scroll={false}
              data-seo-evento="participacion_voz_estudiantil"
              data-seo-ubicacion="asociacion_editorial"
              data-seo-etiqueta="Participar en Voz Estudiantil"
            >
              Participar en Voz Estudiantil
            </Link>
          </div>
        </div>
      </section>

      <section
        className="pub-section pub-section--surface"
        aria-labelledby="junta-titulo"
      >
        <div className="pub-container">
          <div className="pub-junta-head">
            <h2 className="pub-int-heading" id="junta-titulo">
              Junta Directiva 2026
            </h2>
            <p className="pub-int-lead">
              Representantes elegidos por la comunidad estudiantil para coordinar
              proyectos, comisiones y actividades durante el período lectivo.
            </p>
          </div>

          <ul className="pub-junta-grid">
            {juntaDirectivaAeicc.map((miembro) => {
              const tieneFoto = esUrlImagen(miembro.fotoUrl);
              return (
                <li key={`${miembro.cargo}-${miembro.nombre}`}>
                  <article className="pub-junta-card">
                    <div
                      className={
                        tieneFoto
                          ? "pub-junta-portrait pub-junta-portrait--photo"
                          : "pub-junta-portrait"
                      }
                      aria-hidden={!tieneFoto || undefined}
                    >
                      {tieneFoto ? (
                        <img
                          className="pub-junta-photo"
                          src={conBase(miembro.fotoUrl!)}
                          alt={miembro.nombre}
                          width={300}
                          height={168}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="pub-junta-avatar">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="8.5" r="4" />
                            <path d="M4.5 20c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="pub-junta-body">
                      <p className="pub-junta-role">{miembro.cargo}</p>
                      <h3 className="pub-junta-name">{miembro.nombre}</h3>
                      <p className="pub-junta-detail">{miembro.detalle}</p>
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
