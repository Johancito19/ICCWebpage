"use client";

import { useState } from "react";
import type { TextoSeccion } from "@/data/admin-base";

interface ModalTextoSeccionProps {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  textoInicial: TextoSeccion;
  onCerrar: () => void;
  onGuardar: (texto: TextoSeccion) => boolean | Promise<boolean>;
  guardando?: boolean;
}

export default function ModalTextoSeccion({
  etiqueta,
  titulo,
  descripcion,
  textoInicial,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalTextoSeccionProps) {
  const [texto, setTexto] = useState<TextoSeccion>(textoInicial);
  const [error, setError] = useState<string | null>(null);

  const actualizar = (campo: keyof TextoSeccion, valor: string) => {
    setTexto((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    if (!texto.titulo.trim() || !texto.descripcion.trim()) {
      setError("El título y la descripción no pueden quedar vacíos.");
      return;
    }
    setError(null);
    const ok = await onGuardar(texto);
    if (ok) onCerrar();
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-texto-titulo">
      <div className="tarjeta adm-modal-photo-card adm-modal-docente-card">
        <div className="adm-modal-photo-header">
          <div>
            <span className="adm-modal-kicker">{etiqueta}</span>
            <h2 className="adm-modal-photo-title" id="modal-texto-titulo">
              {titulo}
            </h2>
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

        <p className="adm-modal-photo-subtitle">{descripcion}</p>

        <form onSubmit={handleSubmit} className="adm-modal-photo-form">
          <div className="adm-form-group">
            <label htmlFor="texto-seccion-titulo" className="adm-label">
              Título *
            </label>
            <input
              id="texto-seccion-titulo"
              type="text"
              className="input-base adm-login-input"
              value={texto.titulo}
              onChange={(e) => actualizar("titulo", e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label htmlFor="texto-seccion-subtitulo" className="adm-label">
              Subtítulo
            </label>
            <input
              id="texto-seccion-subtitulo"
              type="text"
              className="input-base adm-login-input"
              value={texto.subtitulo}
              onChange={(e) => actualizar("subtitulo", e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label htmlFor="texto-seccion-descripcion" className="adm-label">
              Descripción *
            </label>
            <textarea
              id="texto-seccion-descripcion"
              rows={5}
              className="input-base adm-login-input adm-textarea"
              value={texto.descripcion}
              onChange={(e) => actualizar("descripcion", e.target.value)}
            />
          </div>

          {error && (
            <span className="adm-form-error" role="alert">
              {error}
            </span>
          )}

          <div className="adm-modal-photo-footer">
            <button
              type="button"
              className="adm-btn-secondary adm-modal-btn"
              onClick={onCerrar}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-amarillo adm-modal-btn" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar y publicar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
