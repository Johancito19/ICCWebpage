"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { conBase } from "@/lib/imagenes";

type MenuMovilProps = {
  navigation: ReadonlyArray<{ label: string; href: string }>;
};

export default function MenuMovil({ navigation }: MenuMovilProps) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) dialogRef.current?.close();
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function isCurrent(href: string) {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    dialog.showModal();
    setOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  function handleMenuLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    closeMenu();
    if (href.includes("#")) {
      const [basePath, hash] = href.split("#");
      const targetPath = basePath || "/";
      if (pathname === targetPath && hash) {
        const target = document.getElementById(hash);
        if (target) {
          event.preventDefault();
          const url = targetPath === "/" ? `/#${hash}` : `${targetPath}#${hash}`;
          window.history.pushState(null, "", url);
          window.requestAnimationFrame(() => {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        }
      }
      return;
    }

    if (isCurrent(href)) {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  }

  return (
    <>
      <button
        className="pub-mobile-toggle"
        type="button"
        aria-label="Abrir menú"
        aria-controls="menu-publico"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={openMenu}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M1 4h22M1 12h22M1 20h22" />
        </svg>
      </button>

      <dialog
        className="pub-mobile-menu"
        id="menu-publico"
        ref={dialogRef}
        aria-label="Menú principal"
        onClose={() => setOpen(false)}
      >
        <div className="pub-container pub-mobile-menu-content">
          <div className="pub-mobile-menu-head">
            <Link
              className="pub-brand pub-brand--inverse"
              href="/"
              aria-label="ICC · UNICAH, ir al inicio"
              onClick={(event) => handleMenuLinkClick(event, "/")}
            >
              <Image
                className="pub-brand-emblem"
                src={conBase("/img/publico/emblema-unicah-blanco.svg")}
                alt=""
                width={40}
                height={40}
                fetchPriority="low"
                decoding="async"
                unoptimized
              />
              <span className="pub-brand-text">
                <span className="pub-brand-faculty">ICC</span>
                <span className="pub-brand-university">UNICAH</span>
              </span>
            </Link>
            <button className="pub-mobile-close" type="button" aria-label="Cerrar menú" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M1 1l22 22M23 1 1 23" />
              </svg>
            </button>
          </div>

          <nav className="pub-mobile-menu-nav" aria-label="Navegación principal">
            <ul>
              {navigation.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    className="pub-mobile-menu-link"
                    href={href}
                    scroll={!href.includes("#")}
                    aria-current={isCurrent(href) ? "page" : undefined}
                    onClick={(event) => handleMenuLinkClick(event, href)}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="pub-mobile-menu-bottom">
            <a
              className="btn-amarillo pub-mobile-menu-admissions"
              href="https://registro.app.unicah.net/#/registrarcuenta"
              target="_blank"
              rel="noopener noreferrer"
              data-seo-evento="clic_admisiones"
              data-seo-ubicacion="menu_movil"
              data-seo-etiqueta="Admisiones"
              onClick={closeMenu}
            >
              Admisiones
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
