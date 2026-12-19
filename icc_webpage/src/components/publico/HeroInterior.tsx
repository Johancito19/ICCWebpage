import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/publico/JsonLd";
import { fuentesImagen } from "@/lib/imagenes";
import { esquemaBreadcrumbs } from "@/lib/jsonld";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type HeroInteriorProps = {
  breadcrumb?: ReadonlyArray<BreadcrumbItem>;
  title: ReactNode;
  subtitle: string;
  backgroundImage: string;
  actions?: ReactNode;
  tall?: boolean;
};

export default function HeroInterior({
  breadcrumb,
  title,
  subtitle,
  backgroundImage,
  actions,
  tall = false,
}: HeroInteriorProps) {
  const hasBreadcrumb = Boolean(breadcrumb && breadcrumb.length > 0);
  const fuentes = fuentesImagen(backgroundImage);

  return (
    <section
      className={`pub-int-hero pub-section--dark${tall ? " pub-int-hero--tall" : ""}`}
      aria-labelledby="pagina-titulo"
    >
      <div className="pub-int-hero-bg" aria-hidden="true">
        <picture>
          {fuentes.esResponsiva && (
            <>
              <source media="(width < 40rem)" srcSet={fuentes.movil} />
              <source media="(width < 64rem)" srcSet={fuentes.tablet} />
            </>
          )}
          <img
            className="pub-int-hero-bg-img"
            src={fuentes.escritorio}
            alt=""
            width={1440}
            height={800}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <div className="pub-int-hero-scrim" aria-hidden="true" />

      <div className="pub-container pub-int-hero-inner">
        {hasBreadcrumb && breadcrumb ? (
          <div className="pub-int-hero-top">
            <JsonLd data={esquemaBreadcrumbs(breadcrumb)} />
            <nav className="pub-int-breadcrumb" aria-label="Ruta de navegación">
              <ol>
                {breadcrumb.map((item, idx) => {
                  const isLast = idx === breadcrumb.length - 1;
                  return (
                    <li key={item.label}>
                      {idx > 0 ? (
                        <span className="pub-int-breadcrumb-sep" aria-hidden="true">
                          /
                        </span>
                      ) : null}
                      {item.href && !isLast ? (
                        <Link href={item.href}>{item.label}</Link>
                      ) : (
                        <span aria-current={isLast ? "page" : undefined}>
                          {item.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        ) : null}

        <div className="pub-int-hero-copy">
          <h1 className="pub-int-hero-title" id="pagina-titulo">
            {title}
          </h1>
          <p className="pub-int-hero-subtitle">{subtitle}</p>
          {actions ? <div className="pub-int-hero-actions">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}
