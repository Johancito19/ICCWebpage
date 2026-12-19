import Image from "next/image";
import Link from "next/link";
import type { AreaHome } from "@/lib/data/publico";
import { fuentesImagen } from "@/lib/imagenes";

export default function GaleriaAreas({ areas }: { areas: AreaHome[] }) {
  return (
    <section className="pub-section pub-areas" id="areas" aria-labelledby="areas-titulo">
      <div className="pub-container">
        <div className="pub-areas-intro">
          <h2 className="pub-section-title" id="areas-titulo">
            Tenemos espacios para pensar,
            <br />
            con herramientas para crear.
          </h2>
        </div>

        <ul className="pub-areas-grid" id="galeria-areas">
          {areas.map(({ id, ancla, titulo, alt, imagen, ancho, alto, anchoTablet }) => {
            const fuentes = fuentesImagen(imagen);

            return (
              <li className="pub-area-card" key={id}>
                <figure>
                  <picture>
                    <source
                      media="(width < 40rem)"
                      srcSet={fuentes.movil}
                      width={346}
                      height={316}
                    />
                    <source
                      media="(width < 64rem)"
                      srcSet={fuentes.tablet}
                      width={anchoTablet}
                      height={alto}
                    />
                    <Image
                      src={fuentes.escritorio}
                      alt={alt}
                      width={ancho}
                      height={alto}
                      loading="lazy"
                      decoding="async"
                      unoptimized
                    />
                  </picture>
                </figure>

                <h3 className="pub-area-card-title">
                  <Link
                    className="pub-area-card-link"
                    href={`/academico#${ancla}`}
                    scroll={false}
                  >
                    {titulo}
                  </Link>
                </h3>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
