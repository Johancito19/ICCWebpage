"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type MenuMovilProps = {
  navigation: ReadonlyArray<{ label: string; href: string | null }>;
};

export default function MenuMovil({ navigation }: MenuMovilProps) {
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

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    dialog.showModal();
    setOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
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
              onNavigate={closeMenu}
            >
              <Image
                className="pub-brand-emblem"
                src="/img/publico/emblema-unicah-blanco.svg"
                alt=""
                width={40}
                height={40}
                loading="eager"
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
                  {href ? (
                    <Link
                      className="pub-mobile-menu-link"
                      href={href}
                      aria-current={href === "/" ? "page" : undefined}
                      onNavigate={closeMenu}
                    >
                      {label}
                    </Link>
                  ) : (
                    <button className="pub-mobile-menu-link" type="button" onClick={closeMenu}>
                      {label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="pub-mobile-menu-bottom">
            <button
              className="btn-amarillo pub-mobile-menu-admissions"
              type="button"
              onClick={closeMenu}
            >
              Admisiones
              <span className="pub-arrow" aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
