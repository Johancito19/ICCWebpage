"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import MenuMovil from "@/components/publico/MenuMovil";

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
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;

    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  function isCurrent(href: string) {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleNavClick(href: string) {
    if (href.includes("#")) return;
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
          onClick={() => handleNavClick("/")}
        >
          <Image
            className="pub-brand-emblem"
            src="/img/publico/emblema-unicah.svg"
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
                  aria-current={isCurrent(href) ? "page" : undefined}
                  onClick={() => handleNavClick(href)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pub-header-actions">
          <button className="btn-amarillo pub-admissions" type="button">
            Admisiones
          </button>
          <MenuMovil navigation={navigation} />
        </div>
      </div>
    </header>
  );
}
