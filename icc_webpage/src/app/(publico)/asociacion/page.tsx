import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroInterior from "@/components/publico/HeroInterior";
import { obtenerJuntaAeicc } from "@/lib/data/publico";
import { esUrlImagen } from "@/lib/imagenes";

// Se regenera al publicar desde el panel; respaldo cada 5 minutos.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Asociación de Estudiantes (AEICC) | Portal ICC · UNICAH",
  description:
    "Conoce la Asociación de Estudiantes de Ingeniería en Ciencias de la Computación (AEICC) y su Junta Directiva vigente en UNICAH.",
};

export default async function AsociacionPage() {
  const juntaDirectivaAeicc = await obtenerJuntaAeicc();

  return (
    <>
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
            <Image
              src="/img/publico/noticia-equipo.webp"
              alt="Estudiantes colaboran con sus computadoras en jornadas de trabajo en equipo."
              width={588}
              height={420}
              unoptimized
            />
            <figcaption>
              Estudiantes organizando talleres y actividades colaborativas en UNICAH
            </figcaption>
          </figure>

          <div className="pub-editorial-copy">
            <h2 className="pub-int-heading" id="mision-aeicc-titulo">
              Una comunidad organizada por estudiantes, para estudiantes.
            </h2>
            <p className="pub-editorial-sub">
              Asociación de Estudiantes de ICC (AEICC)
            </p>
            <p>
              Somos el puente entre el estudiantado y la Coordinación de Facultad.
              Gestionamos espacios de aprendizaje extracurricular, tutorías de apoyo
              para primer ingreso, hackathons anuales y proyectos de impacto comunitario.
            </p>

            <hr className="pub-int-divider" />

            <Link className="pub-int-link" href="/#voz-estudiantil" scroll={false}>
              Participar en Voz Estudiantil
              <span className="pub-arrow" aria-hidden="true" />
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
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className="pub-junta-photo"
                          src={miembro.fotoUrl!}
                          alt={miembro.nombre}
                          loading="lazy"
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
