"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import MenuMovil from "@/components/publico/MenuMovil";
import { conBase } from "@/lib/imagenes";

const navigation = [
  { label: "Inicio", href: "/" },
  { label: "Nosotros", href: "/nosotros" },
  { label: "Académico", href: "/academico" },
  { label: "Docentes", href: "/docentes" },
  { label: "Asociación", href: "/asociacion" },
  { label: "Voz Estudiantil", href: "/#voz-estudiantil" },
] as const;

export default function EncabezadoPublico() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const changedRoute = prevPathname.current !== pathname;
    prevPathname.current = pathname;

    if (hash) {
      let raf1 = 0;
      let raf2 = 0;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({
            behavior: changedRoute ? "smooth" : "instant",
            block: "start",
          });
        });
      });

      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    if (changedRoute) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  function isCurrent(href: string) {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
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

    if (isCurrent(href)) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }

  return (
    <header className="pub-header">
      <div className="pub-container pub-header-row">
        <Link
          className="pub-brand"
          href="/"
          aria-label="ICC · UNICAH, ir al inicio"
          onClick={(event) => handleNavClick(event, "/")}
        >
          <Image
            className="pub-brand-emblem"
            src={conBase("/img/publico/emblema-unicah.svg")}
            alt=""
            width={44}
            height={44}
            loading="eager"
            unoptimized
          />
          <span className="pub-brand-text">
            <span className="pub-brand-faculty">ICC</span>
            <span className="pub-brand-university">UNICAH</span>
          </span>
        </Link>

        <nav className="pub-navigation" aria-label="Navegación principal">
          <ul className="pub-navigation-list">
            {navigation.map(({ label, href }) => (
              <li key={label}>
                <Link
                  className="pub-navigation-link"
                  href={href}
                  scroll={!href.includes("#")}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, href)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pub-header-actions">
          <a
            className="btn-amarillo pub-admissions"
            href="https://registro.app.unicah.net/#/registrarcuenta"
            target="_blank"
            rel="noopener noreferrer"
            data-seo-evento="clic_admisiones"
            data-seo-ubicacion="encabezado"
            data-seo-etiqueta="Admisiones"
          >
            Admisiones
          </a>
          <MenuMovil navigation={navigation} />
        </div>
      </div>
    </header>
  );
}
