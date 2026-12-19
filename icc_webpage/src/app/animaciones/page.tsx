import Link from "next/link";
import type { Metadata } from "next";
import "@/styles/animaciones-duolingo.css";
import EscenaCodigoIsometrica from "@/components/animaciones/EscenaCodigoIsometrica";
import EscenaRutaAcademica from "@/components/animaciones/EscenaRutaAcademica";
import EscenaDatosRedes from "@/components/animaciones/EscenaDatosRedes";

export const metadata: Metadata = {
  title: "Animaciones ICC · UNICAH",
  description:
    "Vista previa interna de escenas vectoriales animadas de ICC · UNICAH.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AnimacionesPage() {
  return (
    <main className="dl-page">
      <header className="dl-topbar">
        <Link href="/" className="dl-back">
          <span aria-hidden="true">←</span>
          <span>Volver al Portal ICC</span>
        </Link>
        <span className="dl-tag">Vista previa · Escenas animadas ICC</span>
      </header>

      <div className="dl-rows">
        <section className="dl-row" aria-labelledby="dl-h-codigo">
          <div className="dl-copy">
            <h1 id="dl-h-codigo" className="dl-heading">
              Construye software real.
            </h1>
            <p className="dl-text">
              Desde los primeros algoritmos hasta arquitecturas completas en producción,
              nuestros estudiantes practican resolviendo retos reales de ingeniería desde el
              primer año.
            </p>
            <p className="dl-hint">Haz clic sobre la escena para activar la reacción.</p>
          </div>
          <div className="dl-stage">
            <EscenaCodigoIsometrica />
          </div>
        </section>

        <section className="dl-row dl-row--reverse" aria-labelledby="dl-h-ruta">
          <div className="dl-copy">
            <h2 id="dl-h-ruta" className="dl-heading">
              Avanza a tu propio ritmo.
            </h2>
            <p className="dl-text">
              Un plan de estudios estructurado por hitos claros: cada proyecto, laboratorio y
              materia te acerca a tu especialización en ingeniería en ciencias de la
              computación.
            </p>
            <p className="dl-hint">Haz clic sobre la escena para impulsar el recorrido.</p>
          </div>
          <div className="dl-stage">
            <EscenaRutaAcademica />
          </div>
        </section>

        <section className="dl-row" aria-labelledby="dl-h-datos">
          <div className="dl-copy">
            <h2 id="dl-h-datos" className="dl-heading">
              Ciencia, datos y mentoría.
            </h2>
            <p className="dl-text">
              Docentes e investigadores acompañan cada etapa: ciencia de datos, inteligencia
              artificial, redes e infraestructura moderna aplicados a problemas del entorno.
            </p>
            <p className="dl-hint">Haz clic sobre la escena para celebrar el avance.</p>
          </div>
          <div className="dl-stage">
            <EscenaDatosRedes />
          </div>
        </section>
      </div>
    </main>
  );
}
