"use client";

import { useState } from "react";
import Sidebar, { type UsuarioSidebar } from "@/components/admin/Sidebar";
import Topbar from "@/components/admin/Topbar";
import ModalCerrarSesion from "@/components/admin/ModalCerrarSesion";
import "@/styles/admin-base.css";

interface AdminShellClientProps {
  children: React.ReactNode;
  usuario: UsuarioSidebar;
}

export default function AdminShellClient({
  children,
  usuario,
}: AdminShellClientProps) {
  const [modalSalirAbierto, setModalSalirAbierto] = useState(false);

  return (
    <div className="adm-shell">
      <Sidebar
        usuario={usuario}
        onAbrirModalSalir={() => setModalSalirAbierto(true)}
      />

      <div className="adm-main">
        <Topbar />
        <div className="adm-content">{children}</div>
      </div>

      <ModalCerrarSesion
        abierto={modalSalirAbierto}
        onCerrar={() => setModalSalirAbierto(false)}
      />
    </div>
  );
}
