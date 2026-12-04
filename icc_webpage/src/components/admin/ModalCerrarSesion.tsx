"use client";

import { useTransition } from "react";
import { cerrarSesionAdmin } from "@/app/admin/login/actions";

interface ModalCerrarSesionProps {
  abierto: boolean;
  onCerrar: () => void;
}

export default function ModalCerrarSesion({
  abierto,
  onCerrar,
}: ModalCerrarSesionProps) {
  const [pending, startTransition] = useTransition();

  if (!abierto) return null;

  const handleConfirmar = () => {
    startTransition(async () => {
      await cerrarSesionAdmin();
    });
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="tarjeta adm-modal-card">
        <h2 className="adm-modal-title">¿Desea realmente salir del panel?</h2>
        <p className="adm-modal-desc">
          Tu sesión actual se cerrará y deberás iniciar sesión nuevamente para
          volver a ingresar.
        </p>

        <div className="adm-modal-actions">
          <button
            type="button"
            className="adm-btn-secondary adm-modal-btn"
            onClick={onCerrar}
            disabled={pending}
          >
            No, continuar
          </button>
          <button
            type="button"
            className="adm-btn-danger adm-modal-btn"
            onClick={handleConfirmar}
            disabled={pending}
          >
            {pending ? "Cerrando sesión..." : "Sí, cerrar sesión"}
          </button>
        </div>
      </div>
    </div>
  );
}
