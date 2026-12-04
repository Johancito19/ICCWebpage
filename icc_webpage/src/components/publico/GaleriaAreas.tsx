import Image from "next/image";
import Link from "next/link";
import { areasEspecializacion } from "@/data/publico";

export default function GaleriaAreas() {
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
          {areasEspecializacion.map(({ titulo, alt, archivo, ancho, alto, anchoTablet }) => {
            const source = `/img/publico/${archivo}`;

            return (
              <li className="pub-area-card" key={archivo}>
                <figure>
                  <picture>
                    <source
                      media="(width < 40rem)"
                      srcSet={`${source}-movil.webp`}
                      width={346}
                      height={316}
                    />
                    <source
                      media="(width < 64rem)"
                      srcSet={`${source}-tablet.webp`}
                      width={anchoTablet}
                      height={alto}
                    />
                    <Image
                      src={`${source}.webp`}
                      alt={alt}
                      width={ancho}
                      height={alto}
                      unoptimized
                    />
                  </picture>
                </figure>

                <h3 className="pub-area-card-title">
                  <Link
                    className="pub-area-card-link"
                    href={`/academico#${archivo}`}
                    scroll={false}
                  >
                    {titulo}
                    <span className="pub-arrow" aria-hidden="true" />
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
