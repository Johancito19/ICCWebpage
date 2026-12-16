"use client";

import { useState } from "react";
import { useArrastrarArchivo } from "@/components/admin/useArrastrarArchivo";
import { MiembroJuntaAdmin, TipoEstadoSeccion } from "@/data/admin-base";

interface ModalMiembroJuntaProps {
  abierto: boolean;
  miembroEditar: MiembroJuntaAdmin | null;
  onCerrar: () => void;
  onGuardar: (
    miembro: MiembroJuntaAdmin,
    archivoFoto: File | null
  ) => void | boolean | Promise<boolean>;
  guardando?: boolean;
}

function obtenerIniciales(nombreCompleto: string): string {
  const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "AE";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length > 2 ? 2 : 1][0]}`.toUpperCase();
}

export default function ModalMiembroJunta({
  abierto,
  miembroEditar,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalMiembroJuntaProps) {
  const [cargo, setCargo] = useState(miembroEditar?.cargo ?? "Vocalía de Proyectos");
  const [nombre, setNombre] = useState(miembroEditar?.nombre ?? "");
  const [anioCarrera, setAnioCarrera] = useState(miembroEditar?.anioCarrera ?? "3.° año");
  const [enfoque, setEnfoque] = useState(miembroEditar?.enfoque ?? "");
  const [estadoTexto, setEstadoTexto] = useState(miembroEditar?.estadoTexto ?? "Publicado");
  const [nombreFoto, setNombreFoto] = useState(
    miembroEditar?.fotografia ?? "Ningún archivo seleccionado"
  );
  const [fotoPreviewUrl, setFotoPreviewUrl] = useState<string | undefined>(
    miembroEditar?.fotoPreviewUrl
  );
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);

  const arrastre = useArrastrarArchivo({
    aceptar: "image/png,image/jpeg,image/webp",
    onArchivo: (archivo) => {
      setNombreFoto(archivo.name);
      setArchivoFoto(archivo);
      setFotoPreviewUrl(URL.createObjectURL(archivo));
    },
  });

  if (!abierto) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    const nombreFinal = nombre.trim() || "Nuevo Representante Estudiantil";
    const estadoTipo: TipoEstadoSeccion =
      estadoTexto === "Borrador" ? "neutral" : "publicado";

    const ok = await onGuardar({
      id: miembroEditar ? miembroEditar.id : `aeicc-${Date.now()}`,
      iniciales: obtenerIniciales(nombreFinal),
      cargo: cargo.trim() || "Vocalía Estudiantil",
      nombre: nombreFinal,
      anioCarrera,
      enfoque: enfoque.trim() || "Ingeniería en Ciencias de la Computación",
      periodo: miembroEditar ? miembroEditar.periodo : "Período 2026",
      fotografia: nombreFoto,
      fotoPreviewUrl,
      estadoTexto,
      estadoTipo,
    }, archivoFoto);
    if (ok !== false) onCerrar();
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="tarjeta adm-modal-photo-card adm-modal-docente-card">
        <div className="adm-modal-photo-header">
          <div>
            <span className="adm-modal-kicker">JUNTA DIRECTIVA · AEICC</span>
            <h2 className="adm-modal-photo-title">
              {miembroEditar
                ? "Editar integrante de Junta Directiva"
                : "Agregar integrante a Junta Directiva"}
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

        <p className="adm-modal-photo-subtitle">
          Registra la fotografía, cargo y datos del representante estudiantil en
          /asociacion.
        </p>

        <form onSubmit={handleSubmit} className="adm-modal-photo-form">
          <div className="adm-hero-grid-2">
            <div className="adm-form-group">
              <label htmlFor="cargo-aeicc" className="adm-label">
                Cargo directivo *
              </label>
              <select
                id="cargo-aeicc"
                className="input-base adm-login-input"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
              >
                <option value="Presidencia">Presidencia</option>
                <option value="Vicepresidencia">Vicepresidencia</option>
                <option value="Secretaría General">Secretaría General</option>
                <option value="Tesorería y Logística">
                  Tesorería y Logística
                </option>
                <option value="Vocalía Académica y Tutorías">
                  Vocalía Académica y Tutorías
                </option>
                <option value="Vocalía de Proyectos">
                  Vocalía de Proyectos
                </option>
                <option value="Fiscalía Estudiantil">
                  Fiscalía Estudiantil
                </option>
              </select>
            </div>

            <div className="adm-form-group">
              <label htmlFor="anio-aeicc" className="adm-label">
                Año académico *
              </label>
              <select
                id="anio-aeicc"
                className="input-base adm-login-input"
                value={anioCarrera}
                onChange={(e) => setAnioCarrera(e.target.value)}
              >
                <option value="1.° año">1.° año</option>
                <option value="2.° año">2.° año</option>
                <option value="3.° año">3.° año</option>
                <option value="4.° año">4.° año</option>
                <option value="5.° año">5.° año</option>
              </select>
            </div>
          </div>

          <div className="adm-form-group">
            <label htmlFor="nombre-aeicc" className="adm-label">
              Nombre completo del estudiante *
            </label>
            <input
              id="nombre-aeicc"
              type="text"
              className="input-base adm-login-input"
              placeholder="Ej. Sofía Alejandra Herrera"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className="adm-hero-grid-2">
            <div className="adm-form-group">
              <label htmlFor="enfoque-aeicc" className="adm-label">
                Área o línea de interés *
              </label>
              <input
                id="enfoque-aeicc"
                type="text"
                className="input-base adm-login-input"
                placeholder="Ej. Ingeniería de Software"
                value={enfoque}
                onChange={(e) => setEnfoque(e.target.value)}
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="estado-aeicc" className="adm-label">
                Estado
              </label>
              <select
                id="estado-aeicc"
                className="input-base adm-login-input"
                value={estadoTexto}
                onChange={(e) => setEstadoTexto(e.target.value)}
              >
                <option value="Destacada">Destacada</option>
                <option value="Publicado">Publicado</option>
                <option value="Borrador">Borrador</option>
              </select>
            </div>
          </div>

          <div className="adm-form-group">
            <span className="adm-label">Fotografía del integrante *</span>
            <div
              className={`adm-file-upload-bar ${
                arrastre.arrastrando ? "zona-arrastre-activa" : ""
              }`}
              {...arrastre.zonaProps}
            >
              <div className="adm-file-upload-info">
                <strong className="adm-file-upload-name">{nombreFoto}</strong>
                <span className="adm-file-upload-hint">
                  Arrastra la foto aquí · JPG, PNG o WEBP cuadrado · Máximo 10 MB
                </span>
              </div>

              <label className="adm-btn-secondary adm-file-upload-btn">
                Subir fotografía
                <input type="file" className="adm-file-hidden" {...arrastre.inputProps} />
              </label>
            </div>
            {arrastre.error && (
              <span className="zona-arrastre-error" role="alert">
                {arrastre.error}
              </span>
            )}
          </div>

          <div className="adm-modal-footnotes">
            <span>
              En la página pública se mostrará como «{anioCarrera} ·{" "}
              {enfoque.trim() || "Área de especialización"}».
            </span>
            <span>* Campos obligatorios</span>
          </div>

          <div className="adm-modal-photo-footer">
            <button
              type="button"
              className="adm-btn-secondary adm-modal-btn"
              onClick={onCerrar}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-amarillo adm-modal-btn" disabled={guardando}>
              {guardando ? "Guardando..." : miembroEditar ? "Guardar cambios" : "Agregar integrante"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
