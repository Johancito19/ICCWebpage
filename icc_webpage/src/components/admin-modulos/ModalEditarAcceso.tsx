"use client";

import { useState } from "react";
import type { UsuarioAdmin } from "@/data/admin-modulos";

type Props = {
  usuario: UsuarioAdmin;
  onCerrar: () => void;
  onGuardar: (usuario: UsuarioAdmin) => void | Promise<unknown>;
  onSuspender: (id: string) => void | Promise<unknown>;
  guardando?: boolean;
};

export default function ModalEditarAcceso({
  usuario,
  onCerrar,
  onGuardar,
  onSuspender,
  guardando = false,
}: Props) {
  // El padre monta este modal por usuario, así que el rol inicial se toma aquí.
  const [rol, setRol] = useState<"Editor" | "Coordinador">(usuario.rol);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    onGuardar({
      ...usuario,
      rol,
    });
  };

  const suspender = () => {
    const confirmar = window.confirm(
      `¿Deseas suspender el acceso de ${usuario.nombre}?`
    );

    if (confirmar && !guardando) {
      onSuspender(usuario.id);
    }
  };

  const reactivar = () => {
    if (guardando) return;
    onGuardar({ ...usuario, rol, estado: "Activo" });
  };

  const suspendido = usuario.estado === "Suspendido";

  return (
    <div
      className="uax-modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={onCerrar}
    >
      <div className="uax-modal" onClick={(e) => e.stopPropagation()}>
        <div className="uax-modal-heading">
          <div className="uax-modal-line" />
          <span>USUARIOS Y ACCESOS</span>
        </div>

        <h2>Editar acceso de usuario</h2>

        <p className="uax-modal-description">
          Actualiza el rol o suspende el acceso al panel.
        </p>

        <form onSubmit={guardar}>
          <div className="uax-form-group">
            <label>Nombre completo</label>
            <input type="text" value={usuario.nombre} readOnly />
          </div>

          <div className="uax-form-group">
            <label>Correo institucional</label>
            <input type="email" value={usuario.correo} readOnly />
          </div>

          <div className="uax-form-group">
            <label>Rol asignado</label>

            <div
              className={`uax-role-option ${
                rol === "Editor" ? "uax-role-selected" : ""
              }`}
              onClick={() => setRol("Editor")}
            >
              <div className="uax-role-radio">
                {rol === "Editor" && <span />}
              </div>

              <div>
                <strong>Editor</strong>
                <small>Edita contenido. Sin gestión de usuarios.</small>
              </div>
            </div>

            <div
              className={`uax-role-option ${
                rol === "Coordinador" ? "uax-role-selected" : ""
              }`}
              onClick={() => setRol("Coordinador")}
            >
              <div className="uax-role-radio">
                {rol === "Coordinador" && <span />}
              </div>

              <div>
                <strong>Coordinador</strong>
                <small>Control total del panel y sus accesos.</small>
              </div>
            </div>
          </div>

          <div className="uax-current-status">
            Estado actual: <strong>{usuario.estado}</strong>. Suspender no
            elimina su historial.
          </div>

          <div className="uax-modal-actions uax-edit-actions">
            <button
              type="button"
              className="uax-btn uax-btn-danger"
              onClick={suspendido ? reactivar : suspender}
              disabled={guardando}
            >
              {suspendido ? "Reactivar acceso" : "Suspender acceso"}
            </button>

            <button type="submit" className="uax-btn uax-btn-yellow" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}