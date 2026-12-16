"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar, { type UsuarioSidebar } from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import ModalCerrarSesion from "@/components/admin/ModalCerrarSesion";
import "@/styles/admin-base.css";

interface AdminShellClientProps {
  children: React.ReactNode;
  usuario: UsuarioSidebar;
}

const CONSULTA_MENU_MOVIL = "(max-width: 1024px)";

export default function AdminShellClient({
  children,
  usuario,
}: AdminShellClientProps) {
  const pathname = usePathname();
  const [modalSalirAbierto, setModalSalirAbierto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [rutaAnterior, setRutaAnterior] = useState(pathname);

  if (pathname !== rutaAnterior) {
    setRutaAnterior(pathname);
    setMenuAbierto(false);
  }

  useEffect(() => {
    if (!menuAbierto) return;

    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      setMenuAbierto(false);
      document.getElementById("adm-menu-toggle")?.focus();
    };
    const consulta = window.matchMedia(CONSULTA_MENU_MOVIL);
    const cerrarEnEscritorio = () => {
      if (!consulta.matches) setMenuAbierto(false);
    };

    document.getElementById("adm-sidebar-close")?.focus();
    window.addEventListener("keydown", cerrarConEscape);
    consulta.addEventListener("change", cerrarEnEscritorio);
    return () => {
      window.removeEventListener("keydown", cerrarConEscape);
      consulta.removeEventListener("change", cerrarEnEscritorio);
    };
  }, [menuAbierto]);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className={`adm-shell${menuAbierto ? " adm-shell-menu-abierto" : ""}`}>
      <Sidebar
        usuario={usuario}
        abierto={menuAbierto}
        onCerrar={cerrarMenu}
        onAbrirModalSalir={() => {
          setMenuAbierto(false);
          setModalSalirAbierto(true);
        }}
      />

      <button
        type="button"
        className="adm-sidebar-backdrop"
        aria-label="Cerrar menú"
        tabIndex={-1}
        onClick={cerrarMenu}
      />

      <div className="adm-main">
        <Topbar
          menuAbierto={menuAbierto}
          onAbrirMenu={() => setMenuAbierto(true)}
        />
        <div className="adm-content">{children}</div>
      </div>

      <ModalCerrarSesion
        abierto={modalSalirAbierto}
        onCerrar={() => setModalSalirAbierto(false)}
      />
    </div>
  );
}
