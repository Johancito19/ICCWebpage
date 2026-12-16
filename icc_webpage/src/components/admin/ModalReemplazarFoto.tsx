"use client";

import { useState } from "react";
import { useArrastrarArchivo } from "@/components/admin/useArrastrarArchivo";
import { DatosFotografiaPortada } from "@/data/admin-base";

interface ModalReemplazarFotoProps {
  abierto: boolean;
  fotoActual: DatosFotografiaPortada;
  onCerrar: () => void;
  onGuardar: (nuevaFoto: DatosFotografiaPortada, archivo: File | null) => void;
  guardando?: boolean;
}

export default function ModalReemplazarFoto({
  abierto,
  fotoActual,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalReemplazarFotoProps) {
  const [nombreArchivo, setNombreArchivo] = useState(fotoActual.nombreArchivo);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [textoAlternativo, setTextoAlternativo] = useState("");
  const arrastre = useArrastrarArchivo({
    aceptar: "image/png,image/jpeg,image/webp",
    onArchivo: (seleccionado) => {
      setArchivo(seleccionado);
      setNombreArchivo(seleccionado.name);
    },
  });

  if (!abierto) return null;

  const handleGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    onGuardar(
      {
        nombreArchivo,
        dimensiones: fotoActual.dimensiones,
        textoAlternativo: textoAlternativo.trim() || fotoActual.textoAlternativo,
      },
      archivo
    );
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="tarjeta adm-modal-photo-card">
        <div className="adm-modal-photo-header">
          <div>
            <span className="adm-modal-kicker">IMAGEN DE PORTADA</span>
            <h2 className="adm-modal-photo-title">Reemplazar fotografía</h2>
          </div>

          <button
            type="button"
            className="adm-modal-close"
            onClick={onCerrar}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <p className="adm-modal-photo-subtitle">
          Actualiza la imagen principal de Home ICC · UNICAH.
        </p>

        <form onSubmit={handleGuardar} className="adm-modal-photo-form">
          <div className="adm-current-photo-row">
            <div className="adm-current-photo-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="adm-photo-svg">
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="2.2"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle cx="9" cy="9.5" r="1.5" fill="currentColor" />
                <path
                  d="M4 17.5L9.2 12.6L13 16L16.2 13.2L20 17.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="adm-current-photo-meta">
              <span className="adm-current-photo-label">FOTOGRAFÍA ACTUAL</span>
              <span className="adm-current-photo-file">
                {nombreArchivo} · {fotoActual.dimensiones}
              </span>
            </div>
          </div>

          <div
            className={`adm-dropzone ${arrastre.arrastrando ? "zona-arrastre-activa" : ""}`}
            {...arrastre.zonaProps}
          >
            <svg viewBox="0 0 24 24" fill="none" className="adm-upload-icon">
              <path
                d="M12 15V4M12 4L8 8M12 4L16 8"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 15.5V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V15.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <strong className="adm-dropzone-title">
              Arrastra tu nueva fotografía aquí
            </strong>
            <span className="adm-dropzone-hint">
              JPG, PNG o WEBP · Máximo 10 MB
              <br />
              Recomendado: 1440 × 800 px
            </span>

            <label className="adm-btn-secondary adm-dropzone-btn">
              Seleccionar fotografía
              <input type="file" className="adm-file-hidden" {...arrastre.inputProps} />
            </label>

            {archivo && (
              <span className="adm-dropzone-hint">Seleccionado: {archivo.name}</span>
            )}
            {arrastre.error && (
              <span className="zona-arrastre-error" role="alert">
                {arrastre.error}
              </span>
            )}
          </div>

          <div className="adm-form-group">
            <label htmlFor="texto-alt-foto" className="adm-label">
              Texto alternativo *
            </label>
            <input
              id="texto-alt-foto"
              type="text"
              className="input-base adm-login-input"
              placeholder="Describe lo que aparece en la fotografía"
              value={textoAlternativo}
              onChange={(e) => setTextoAlternativo(e.target.value)}
            />
          </div>

          <div className="adm-modal-info-note">
            La fotografía actual se conservará hasta que guardes el reemplazo.
          </div>

          <div className="adm-modal-photo-footer">
            <button
              type="button"
              className="adm-btn-secondary adm-modal-btn"
              onClick={onCerrar}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-amarillo adm-modal-btn"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar fotografía"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
