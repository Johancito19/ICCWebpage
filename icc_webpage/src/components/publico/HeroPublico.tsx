import Link from "next/link";

export default function HeroPublico() {
  return (
    <section className="pub-hero pub-section--dark" aria-labelledby="inicio">
      <div className="pub-hero-bg" aria-hidden="true" />
      <div className="pub-hero-scrim" aria-hidden="true" />
      <div className="pub-container pub-hero-content">
        <div className="pub-hero-copy">
          <h1 className="pub-title" id="inicio">
            <span className="pub-hero-line">
              <span className="pub-hero-line-inner">Construye el futuro</span>
            </span>
            <span className="pub-hero-line">
              <span className="pub-hero-line-inner pub-hero-line-inner--delay">desde Honduras</span>
            </span>
          </h1>
          <p className="pub-hero-subtitle pub-hero-enter-subtitle">
            Programa, conecta y construye en UNICAH.
          </p>

          <div className="pub-hero-actions pub-hero-enter-actions">
            <button className="btn-amarillo pub-hero-action" type="button">
              Únete ahora
              <span className="pub-arrow" aria-hidden="true" />
            </button>
            <Link className="btn-outline pub-hero-action" href="/nosotros">
              Conoce ICC
              <span className="pub-arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
