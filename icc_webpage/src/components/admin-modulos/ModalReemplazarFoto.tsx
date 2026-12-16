"use client";

import { useState } from "react";
import { useArrastrarArchivo } from "@/components/admin/useArrastrarArchivo";

interface ModalReemplazarFotoProps {
  abierto: boolean;
  nombreNoticia: string;
  fotografiaActual: string;
  onCerrar: () => void;
  onGuardar: (archivo: File) => void | boolean | Promise<boolean>;
  guardando?: boolean;
}

export default function ModalReemplazarFoto({
  abierto,
  nombreNoticia,
  fotografiaActual,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalReemplazarFotoProps) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const arrastre = useArrastrarArchivo({
    aceptar: "image/png,image/jpeg,image/webp",
    onArchivo: setArchivo,
  });

  if (!abierto) return null;

  const guardar = async () => {
    if (!archivo) {
      alert("Selecciona una fotografía.");
      return;
    }

    const ok = await onGuardar(archivo);
    if (ok !== false) onCerrar();
  };

  return (
    <div className="am-modal-backdrop" role="dialog" aria-modal="true">
      <div className="am-modal am-modal-foto">
        <div className="am-modal-header">
          <div>
            <span className="am-modal-kicker">ACTUALIDAD ICC</span>
            <h2>Reemplazar fotografía</h2>
            <p>Cambia la fotografía de portada de la noticia seleccionada.</p>
          </div>

          <button
            type="button"
            className="am-modal-close"
            onClick={onCerrar}
            aria-label="Cerrar modal"
          >
            ×
          </button>
        </div>

        <div className="am-form-body">
          <div className="am-current-photo">
            <strong>Noticia seleccionada</strong>
            <span>{nombreNoticia}</span>
          </div>

          <div
            className={`am-upload-box am-upload-large ${
              arrastre.arrastrando ? "zona-arrastre-activa" : ""
            }`}
            {...arrastre.zonaProps}
          >
            <div className="am-upload-icon">↑</div>
            <strong>Arrastra la fotografía aquí</strong>
            <small>JPG, PNG o WEBP · Máximo 10 MB</small>

            <label className="am-upload-button">
              Seleccionar fotografía
              <input type="file" {...arrastre.inputProps} />
            </label>

            {arrastre.error && (
              <span className="zona-arrastre-error" role="alert">
                {arrastre.error}
              </span>
            )}
          </div>

          <div className="am-info-box">
            <strong>Fotografía actual</strong>
            <small>
              {fotografiaActual || "No hay una fotografía registrada"}
            </small>
          </div>

          {archivo && (
            <div className="am-selected-file">
              <strong>Nuevo archivo seleccionado:</strong>
              <span>{archivo.name}</span>
            </div>
          )}
        </div>

        <div className="am-modal-footer">
          <button
            type="button"
            className="am-btn-secondary"
            onClick={onCerrar}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="am-btn-primary"
            onClick={() => void guardar()}
            disabled={guardando}
          >
            {guardando ? "Guardando..." : "Guardar fotografía"}
          </button>
        </div>
      </div>
    </div>
  );
}