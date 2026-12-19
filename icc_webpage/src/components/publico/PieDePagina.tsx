"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { conBase } from "@/lib/imagenes";

const GMAIL_REGISTRO_URL = `https://mail.google.com/mail/?${new URLSearchParams({
  view: "cm",
  fs: "1",
  to: "registroscj@unicah.edu",
  su: "Consulta · Facultad ICC UNICAH",
}).toString()}`;

const grupos = [
  {
    titulo: "Explora ICC",
    area: "explore",
    enlaces: [
      { titulo: "Inicio", href: "/" },
      { titulo: "Nosotros", href: "/nosotros" },
      { titulo: "Académico", href: "/academico" },
      { titulo: "Docentes", href: "/docentes" },
    ],
  },
  {
    titulo: "Conecta",
    area: "connect",
    enlaces: [
      { titulo: "Asociación", href: "/asociacion" },
      { titulo: "Voz Estudiantil", href: "/#voz-estudiantil" },
      { titulo: "Actualidad", href: "/#actualidad" },
      { titulo: "Vinculación", href: "/#vinculacion" },
    ],
  },
];

const redes = [
  {
    nombre: "Facebook",
    href: "https://www.facebook.com/iccunicah?locale=es_LA",
    icono:
      "M14 21v-8h2.7l.4-3H14V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.8a21 21 0 0 0-2.5-.2c-2.5 0-4.3 1.5-4.3 4.4v2H8v3h2.5v8H14Z",
  },
  {
    nombre: "Instagram",
    href: "https://www.instagram.com/iccunicah/",
    icono:
      "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM17.5 6.6h.1",
  },
  {
    nombre: "LinkedIn",
    href: "https://www.linkedin.com/school/universidad-cat%C3%B3lica-de-honduras-%27nuestra-se%C3%B1ora-reina-de-la-paz%27/",
    icono:
      "M3.5 9h3v11h-3zM6.7 5a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0Z M10 9h3v1.7a4 4 0 0 1 3.4-1.9c3.1 0 4.1 1.9 4.1 4.5V20h-3v-6c0-1.4-.6-2.2-1.9-2.2-1.4 0-2.6 1-2.6 2.6V20h-3V9Z",
  },
];

export default function PieDePagina() {
  const pathname = usePathname();

  function handleFooterLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (href.includes("#")) {
      const [basePath, hash] = href.split("#");
      const targetPath = basePath || "/";
      if (pathname === targetPath && hash) {
        const target = document.getElementById(hash);
        if (target) {
          event.preventDefault();
          const url = targetPath === "/" ? `/#${hash}` : `${targetPath}#${hash}`;
          window.history.pushState(null, "", url);
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
      return;
    }

    if (pathname === href) {
      event.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }

  return (
    <footer className="pub-footer">
      <div className="pub-container">
        <div className="pub-footer-grid">
          <div className="pub-footer-details">
            <div className="pub-footer-brand">
              <Image
                src={conBase("/img/publico/escudo-icc-blanco.png")}
                alt=""
                width={88}
                height={88}
                loading="lazy"
                decoding="async"
                unoptimized
              />
              <div>
                <p className="pub-footer-brand-name">ICC / UNICAH</p>
                <p className="pub-footer-brand-faculty">Facultad de Ingeniería en Ciencias de la Computación</p>
              </div>
            </div>

            <p className="pub-footer-university">Universidad Católica de Honduras</p>
            <address className="pub-footer-contact">
              <p>
                <a
                  className="pub-footer-link"
                  href={GMAIL_REGISTRO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-seo-evento="contacto_coordinacion"
                  data-seo-ubicacion="footer_correo"
                  data-seo-etiqueta="registroscj@unicah.edu"
                >
                  registroscj@unicah.edu
                </a>
              </p>
              <p className="pub-footer-phone">
                <a
                  className="pub-footer-link"
                  href="https://wa.me/50495000563"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-seo-evento="contacto_coordinacion"
                  data-seo-ubicacion="footer_whatsapp"
                  data-seo-etiqueta="+504 9500-0563"
                >
                  +504 9500-0563
                </a>
              </p>
            </address>
          </div>

          {grupos.map(({ titulo, area, enlaces }) => (
            <nav className={`pub-footer-nav pub-footer-nav--${area}`} aria-label={titulo} key={area}>
              <h2 className="pub-footer-heading">{titulo}</h2>
              <ul>
                {enlaces.map(({ titulo, href }) => (
                  <li key={titulo}>
                    <Link
                      className="pub-footer-link"
                      href={href}
                      scroll={!href.includes("#")}
                      onClick={(event) => handleFooterLinkClick(event, href)}
                    >
                      {titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="pub-footer-social">
            <h2 className="pub-footer-heading">Síguenos</h2>
            <ul className="pub-footer-social-list">
              {redes.map(({ nombre, href, icono }) => (
                <li key={nombre}>
                  <a
                    className="pub-footer-social-icon"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nombre}
                    data-seo-evento="clic_red_social"
                    data-seo-ubicacion="footer_redes"
                    data-seo-etiqueta={nombre}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
                      <path d={icono} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <p className="pub-footer-country">Honduras</p>
          </div>
        </div>

        <div className="pub-footer-bottom">
          <ul className="pub-footer-legal">
            <li><button className="pub-footer-link" type="button">Privacidad</button></li>
            <li><button className="pub-footer-link" type="button">Accesibilidad</button></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
