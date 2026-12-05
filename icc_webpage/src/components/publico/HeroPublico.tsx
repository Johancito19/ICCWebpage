import Link from "next/link";
import type { HeroPublicoDatos } from "@/lib/data/publico";
import { conBase } from "@/lib/imagenes";

function dividirTitular(titular: string): [string, string] {
  const palabras = titular.trim().split(/\s+/);
  const corte = Math.ceil(palabras.length / 2);
  return [palabras.slice(0, corte).join(" "), palabras.slice(corte).join(" ")];
}

export default function HeroPublico({ hero }: { hero: HeroPublicoDatos }) {
  const [lineaUno, lineaDos] = dividirTitular(hero.titular);

  return (
    <section className="pub-hero pub-section--dark" aria-labelledby="inicio">
      <div
        className="pub-hero-bg"
        aria-hidden="true"
        style={{
          backgroundImage: `url("${encodeURI(
            conBase(hero.imagenUrl ?? "/img/publico/hero-icc.webp")
          )}")`,
        }}
      />
      <div className="pub-hero-scrim" aria-hidden="true" />
      <div className="pub-container pub-hero-content">
        <div className="pub-hero-copy">
          <h1 className="pub-title" id="inicio">
            <span className="pub-hero-line">
              <span className="pub-hero-line-inner">{lineaUno}</span>
            </span>
            <span className="pub-hero-line">
              <span className="pub-hero-line-inner pub-hero-line-inner--delay">{lineaDos}</span>
            </span>
          </h1>
          <p className="pub-hero-subtitle pub-hero-enter-subtitle">
            {hero.subtitulo}
          </p>

          <div className="pub-hero-actions pub-hero-enter-actions">
            <Link className="btn-amarillo pub-hero-action" href={hero.botonPrimarioHref}>
              {hero.botonPrimario}
              <span className="pub-arrow" aria-hidden="true" />
            </Link>
            <Link className="btn-outline pub-hero-action" href={hero.botonSecundarioHref}>
              {hero.botonSecundario}
              <span className="pub-arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
