export default function HeroPublico() {
  return (
    <section className="pub-hero pub-section--dark" aria-labelledby="inicio">
      <div className="pub-container pub-hero-content">
        <p className="pub-eyebrow">Ingeniería en Ciencias de la Computación</p>

        <div className="pub-hero-copy">
          <h1 className="pub-title" id="inicio">
            Construye el futuro
            <br />
            desde Honduras
          </h1>
          <p className="pub-hero-subtitle">Programa, conecta y construye en UNICAH.</p>

          <div className="pub-hero-actions">
            <button className="btn-amarillo pub-hero-action" type="button">
              Únete ahora
              <span className="pub-arrow" aria-hidden="true" />
            </button>
            <a className="btn-outline pub-hero-action" href="#nosotros">
              Conoce ICC
              <span className="pub-arrow" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
