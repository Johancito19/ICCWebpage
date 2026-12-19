import type { AliadoPublico } from "@/lib/data/publico";

const ESPACIOS_LOGO = 6;

export default function Vinculacion({ aliados = [] }: { aliados?: AliadoPublico[] }) {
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
              <img
                src={aliado.logoUrl}
                alt={aliado.nombre}
                width={160}
                height={48}
                loading="lazy"
                decoding="async"
              />
            ) : (
              aliado.nombre
            );

            return (
              <li key={aliado.id}>
                <span>
                  {aliado.sitioWeb ? (
                    <a
                      href={aliado.sitioWeb}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-seo-evento="clic_aliado_vinculacion"
                      data-seo-ubicacion="home_vinculacion"
                      data-seo-etiqueta={aliado.nombre}
                    >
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
