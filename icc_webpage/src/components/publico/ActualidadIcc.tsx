import Image from "next/image";
import type { ActualidadDatos, NoticiaPublica } from "@/lib/data/publico";
import { fuentesImagen } from "@/lib/imagenes";
import ProximosEventos from "./ProximosEventos";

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
        <Image
          src={fuentes.escritorio}
          alt={alt}
          width={ancho}
          height={alto}
          loading="lazy"
          decoding="async"
          unoptimized
        />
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
            <ProximosEventos eventos={proximosEventos} />
          </aside>
        </div>
      </div>
    </section>
  );
}
