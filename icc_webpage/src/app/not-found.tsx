import type { Metadata } from "next";
import Link from "next/link";
import EncabezadoPublico from "@/components/publico/EncabezadoPublico";
import PieDePagina from "@/components/publico/PieDePagina";
import "@/styles/publico.css";
import "@/styles/publico-interiores.css";

export const metadata: Metadata = {
  title: "Página no encontrada (404)",
  description:
    "La página que buscas no existe o fue movida. Explora el plan de estudios, claustro docente e información oficial de Ingeniería en Ciencias de la Computación en UNICAH.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="pub-home">
      <EncabezadoPublico />
      <main className="pub-section" aria-labelledby="error-404-titulo">
        <div
          className="pub-container"
          style={{
            paddingBlock: "4.5rem",
            maxWidth: "46rem",
            textAlign: "center",
          }}
        >
          <p
            className="etiqueta-seccion"
            style={{ justifyContent: "center", marginBottom: "1rem" }}
          >
            Error 404 · Ruta no disponible
          </p>
          <h1
            id="error-404-titulo"
            className="pub-int-heading"
            style={{ marginBottom: "1rem" }}
          >
            No encontramos la página que estabas buscando.
          </h1>
          <p
            className="pub-int-lead"
            style={{ marginInline: "auto", marginBottom: "2rem" }}
          >
            Es posible que el enlace haya cambiado o esté escrito de forma
            incorrecta. Puedes continuar explorando las secciones principales de
            Ingeniería en Ciencias de la Computación · UNICAH:
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.85rem",
              justifyContent: "center",
            }}
          >
            <Link href="/" className="btn-amarillo">
              Ir al inicio
            </Link>
            <Link href="/academico" className="btn-outline">
              Plan de estudios
            </Link>
            <Link href="/docentes" className="btn-outline">
              Claustro docente
            </Link>
            <Link href="/nosotros" className="btn-outline">
              Sobre la facultad
            </Link>
          </div>
        </div>
      </main>
      <PieDePagina />
    </div>
  );
}
