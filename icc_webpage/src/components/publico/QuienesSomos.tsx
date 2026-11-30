import Image from "next/image";
import FotoRevelada from "@/components/publico/FotoRevelada";

export default function QuienesSomos() {
  return (
    <section className="pub-section" id="nosotros" aria-labelledby="nosotros-titulo">
      <div className="pub-container pub-about">
        <FotoRevelada className="pub-about-figure">
          <picture>
            <source
              media="(width < 40rem)"
              srcSet="/img/publico/quienes-somos-movil.webp"
              width={346}
              height={316}
            />
            <source
              media="(width < 64rem)"
              srcSet="/img/publico/quienes-somos-tablet.webp"
              width={704}
              height={480}
            />
            <Image
              src="/img/publico/quienes-somos.webp"
              alt="Cuatro estudiantes conversan alrededor de una mesa con una computadora portátil."
              width={588}
              height={480}
              unoptimized
            />
          </picture>
        </FotoRevelada>

        <div className="pub-about-copy">
          <h2 className="pub-section-title" id="nosotros-titulo">
            Estudia con gente que también quiere construir.
          </h2>
          <p className="pub-about-subtitle">
            Facultad de Ingeniería en Ciencias de la Computación
          </p>
          <p className="pub-about-description">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo eget
            magna fermentum iaculis. Aenean euismod, nibh in facilisis viverra, lorem ipsum
            dolor sit amet.
          </p>

          <button className="pub-about-link" type="button">
            Conoce nuestra facultad
            <span className="pub-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
