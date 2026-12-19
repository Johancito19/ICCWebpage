import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroInterior from "@/components/publico/HeroInterior";
import { conBase } from "@/lib/imagenes";
import PerspectivaIcc from "@/components/publico/PerspectivaIcc";
import type { PrincipioInstitucional } from "@/data/interiores";
import { obtenerIndicadores, obtenerPrincipios } from "@/lib/data/publico";
import { construirMetadataPagina } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = construirMetadataPagina({
  titulo: "Nosotros · Historia, Misión y Visión",
  descripcion:
    "Conoce la historia, misión, visión, valores e indicadores de la Facultad de Ingeniería en Ciencias de la Computación de la Universidad Católica de Honduras.",
  ruta: "/nosotros",
  imagenOg: "/img/publico/quienes-somos.webp",
  imagenAlt:
    "Comunidad académica de Ingeniería en Ciencias de la Computación en UNICAH",
  palabrasClave: [
    "Facultad de Ingeniería en Ciencias de la Computación UNICAH",
    "misión y visión ICC UNICAH",
    "estudiar computación en UNICAH",
  ],
});

function IconoPrincipio({ id }: { id: PrincipioInstitucional["id"] }) {
  if (id === "mision") {
    return (
      <svg
        className="pub-mvv-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r="1.2" />
      </svg>
    );
  }

  if (id === "vision") {
    return (
      <svg
        className="pub-mvv-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12c2.5-4.5 6-6.5 10-6.5s7.5 2 10 6.5c-2.5 4.5-6 6.5-10 6.5S4.5 16.5 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <svg
      className="pub-mvv-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3 4 6.5V12c0 4.8 3.4 8.5 8 10 4.6-1.5 8-5.2 8-10V6.5L12 3Z" />
      <path d="m9 12.2 2 2 4.2-4.2" />
    </svg>
  );
}

export default async function NosotrosPage() {
  const [principiosInstitucionales, indicadoresNosotros] = await Promise.all([
    obtenerPrincipios(),
    obtenerIndicadores(),
  ]);

  return (
    <>
      <HeroInterior
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Nosotros" },
        ]}
        title={
          <>
            Formamos ingenieros con
            <br />
            rigor técnico y propósito.
          </>
        }
        subtitle="Conoce la historia, los principios y la comunidad académica de la Facultad de Ingeniería en Ciencias de la Computación en la Universidad Católica de Honduras."
        backgroundImage="/img/publico/quienes-somos.webp"
      />

      <section className="pub-section" aria-labelledby="identidad-titulo">
        <div className="pub-container pub-editorial-split">
          <div className="pub-editorial-copy">
            <h2 className="pub-int-heading" id="identidad-titulo">
              Tecnología al servicio de Honduras y el mundo.
            </h2>
            <p className="pub-editorial-sub">
              Facultad de Ingeniería en Ciencias de la Computación
            </p>
            <p>
              Desde nuestra fundación en la Universidad Católica de Honduras, hemos
              impulsado una formación que equilibra los fundamentos científicos de la
              computación con la construcción práctica de sistemas reales.
            </p>
            <p>
              Nuestros estudiantes se forman en laboratorios activos, proyectos
              colaborativos y vinculación directa con el sector tecnológico nacional e
              internacional.
            </p>

            <hr className="pub-int-divider" />

            <Link className="pub-int-link" href="/academico">
              Explorar plan de estudios
            </Link>
          </div>

          <figure className="pub-editorial-figure">
            <Image
              src={conBase("/img/publico/hero-icc.webp")}
              alt="Estudiantes de Ingeniería en Ciencias de la Computación trabajando en laboratorio UNICAH."
              width={532}
              height={420}
              loading="lazy"
              decoding="async"
              unoptimized
            />
            <figcaption>
              Estudiantes de ICC trabajando en proyectos en laboratorio UNICAH
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        className="pub-section pub-section--surface"
        aria-labelledby="principios-titulo"
      >
        <div className="pub-container">
          <div className="pub-mvv-head">
            <h2 className="pub-int-heading" id="principios-titulo">
              Lo que guía nuestra formación.
            </h2>
          </div>

          <ul className="pub-mvv-grid">
            {principiosInstitucionales.map((principio) => (
              <li key={principio.id}>
                <article className="pub-mvv-card">
                  <IconoPrincipio id={principio.id} />
                  <h3 className="pub-mvv-title">{principio.titulo}</h3>
                  <p className="pub-mvv-desc">{principio.descripcion}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PerspectivaIcc items={indicadoresNosotros} />
    </>
  );
}
