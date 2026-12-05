import type { AliadoPublico } from "@/lib/data/publico";

const ESPACIOS_LOGO = 6;

export default function Vinculacion({ aliados = [] }: { aliados?: AliadoPublico[] }) {
  // Mientras no haya aliados publicados se mantienen los espacios del diseño.
  if (aliados.length === 0) {
    return (
      <section className="pub-container pub-partnership" id="vinculacion" aria-label="Aliados de vinculación">
        <div className="pub-partnership-allies">
          <div className="pub-partnership-logos" aria-hidden="true">
            {Array.from({ length: ESPACIOS_LOGO }, (_, index) => <span key={index}>Logo</span>)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pub-container pub-partnership" id="vinculacion" aria-label="Aliados de vinculación">
      <div className="pub-partnership-allies">
        <ul className="pub-partnership-logos">
          {aliados.map((aliado) => {
            const contenido = aliado.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={aliado.logoUrl} alt={aliado.nombre} loading="lazy" />
            ) : (
              aliado.nombre
            );

            return (
              <li key={aliado.id}>
                <span>
                  {aliado.sitioWeb ? (
                    <a href={aliado.sitioWeb} target="_blank" rel="noopener noreferrer">
                      {contenido}
                    </a>
                  ) : (
                    contenido
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
