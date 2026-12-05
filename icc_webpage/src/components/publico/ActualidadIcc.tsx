import Image from "next/image";
import type { ActualidadDatos, NoticiaPublica } from "@/lib/data/publico";
import { fuentesImagen } from "@/lib/imagenes";

function FotoNoticia({ noticia }: { noticia: NoticiaPublica }) {
  const { alt, imagen, ancho, alto, anchoTablet, altoMovil } = noticia;
  const fuentes = fuentesImagen(imagen);

  return (
    <figure className="pub-news-photo">
      <picture>
        <source
          media="(width < 40rem)"
          srcSet={fuentes.movil}
          width={346}
          height={altoMovil}
        />
        <source
          media="(width < 64rem)"
          srcSet={fuentes.tablet}
          width={anchoTablet}
          height={alto}
        />
        <Image src={fuentes.escritorio} alt={alt} width={ancho} height={alto} unoptimized />
      </picture>
    </figure>
  );
}

export default function ActualidadIcc({ actualidad }: { actualidad: ActualidadDatos }) {
  const { destacada: noticiaDestacada, breves: noticiasBreves, eventos: proximosEventos } = actualidad;

  return (
    <section
      className="pub-section pub-section--surface pub-news"
      id="actualidad"
      aria-labelledby="actualidad-titulo"
    >
      <div className="pub-container">
        <h2 className="pub-section-title" id="actualidad-titulo">
          Nuestra facultad demuestra estudiantes de ingenio y servicio.
        </h2>

        <div className="pub-news-layout">
          {noticiaDestacada && (
            <article className="pub-news-featured">
              <FotoNoticia noticia={noticiaDestacada} />
              <h3 className="pub-news-featured-title">{noticiaDestacada.titulo}</h3>
              <p className="pub-news-summary">{noticiaDestacada.resumen}</p>
            </article>
          )}

          <div className="pub-news-briefs">
            {noticiasBreves.map((noticia) => (
              <article key={noticia.id}>
                <FotoNoticia noticia={noticia} />
                <h3 className="pub-news-brief-title">{noticia.titulo}</h3>
                <p className="pub-news-brief-summary">{noticia.resumen}</p>
              </article>
            ))}
          </div>

          <aside className="pub-news-events" aria-labelledby="proximos-eventos">
            <h3 className="pub-news-events-title" id="proximos-eventos">Próximos eventos</h3>
            <ul className="pub-event-list">
              {proximosEventos.length === 0 && (
                <li className="pub-event">
                  <h4 className="pub-event-title">Pronto anunciaremos nuevos eventos.</h4>
                </li>
              )}
              {proximosEventos.map(({ id, titulo, fecha }) => (
                <li className="pub-event" key={id}>
                  <p className="pub-event-date">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
                      <rect x="2" y="3.5" width="12" height="10.5" rx="1.5" />
                      <path d="M5 2v3m6-3v3M2 7h12m-9 3h.5m2.5 0h.5m2.5 0h.5M5 12h.5M8 12h.5" />
                    </svg>
                    {fecha}
                  </p>
                  <h4 className="pub-event-title">{titulo}</h4>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
