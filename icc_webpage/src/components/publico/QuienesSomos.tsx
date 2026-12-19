"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { TextoSeccion } from "@/data/admin-base";
import { conBase } from "@/lib/imagenes";

export default function QuienesSomos({ texto }: { texto: TextoSeccion }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) {
      return;
    }

    section.classList.add("pub-about-armed");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          section.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      section.classList.remove("pub-about-armed", "is-visible");
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="pub-section pub-about-section"
      id="nosotros"
      aria-labelledby="nosotros-titulo"
    >
      <div className="pub-container pub-about">
        <figure className="pub-about-figure">
          <picture>
            <source
              media="(width < 40rem)"
              srcSet={conBase("/img/publico/quienes-somos-movil.webp")}
              width={346}
              height={316}
            />
            <source
              media="(width < 64rem)"
              srcSet={conBase("/img/publico/quienes-somos-tablet.webp")}
              width={704}
              height={480}
            />
            <Image
              src={conBase("/img/publico/quienes-somos.webp")}
              alt="Cuatro estudiantes conversan alrededor de una mesa con una computadora portátil."
              width={588}
              height={480}
              loading="lazy"
              decoding="async"
              unoptimized
            />
          </picture>
        </figure>

        <div className="pub-about-copy">
          <h2 className="pub-section-title" id="nosotros-titulo">
            {texto.titulo}
          </h2>
          {texto.subtitulo && <p className="pub-about-subtitle">{texto.subtitulo}</p>}
          <p className="pub-about-description pub-texto-editable">{texto.descripcion}</p>

          <Link className="pub-about-link" href="/nosotros">
            Conoce nuestra facultad
          </Link>
        </div>
      </div>
    </section>
  );
}
