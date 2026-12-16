"use client";

import { useState } from "react";
import { useArrastrarArchivo } from "@/components/admin/useArrastrarArchivo";
import { PerfilDocenteAdmin, TipoEstadoSeccion } from "@/data/admin-base";

interface ModalDocenteProps {
  abierto: boolean;
  docenteEditar: PerfilDocenteAdmin | null;
  onCerrar: () => void;
  onGuardar: (
    docente: PerfilDocenteAdmin,
    archivoFoto: File | null,
    textoAlternativo: string
  ) => void | boolean | Promise<boolean>;
  guardando?: boolean;
}

export default function ModalDocente({
  abierto,
  docenteEditar,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalDocenteProps) {
  const [nombreCargo, setNombreCargo] = useState(docenteEditar?.nombreCargo ?? "");
  const [especialidad, setEspecialidad] = useState(
    docenteEditar?.especialidadJornada ?? ""
  );
  const [esCoordinacion, setEsCoordinacion] = useState(
    Boolean(docenteEditar?.esCoordinacion)
  );
  const [correo, setCorreo] = useState(docenteEditar?.correo ?? "");
  const [whatsapp, setWhatsapp] = useState(docenteEditar?.whatsapp ?? "");
  const [horario, setHorario] = useState(docenteEditar?.horario ?? "");
  const [descripcion, setDescripcion] = useState(docenteEditar?.descripcion ?? "");
  const [estadoTexto, setEstadoTexto] = useState(docenteEditar?.estadoTexto ?? "Borrador");
  const [nombreFoto, setNombreFoto] = useState(
    docenteEditar?.fotoUrl
      ? "Fotografía institucional registrada"
      : "Ningún archivo seleccionado"
  );
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const [textoAlternativo, setTextoAlternativo] = useState(
    docenteEditar?.fotoAlt ?? docenteEditar?.nombreCargo ?? ""
  );

  const arrastre = useArrastrarArchivo({
    aceptar: "image/png,image/jpeg,image/webp",
    onArchivo: (archivo) => {
      setNombreFoto(archivo.name);
      setArchivoFoto(archivo);
    },
  });

  if (!abierto) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    const estadoTipo: TipoEstadoSeccion =
      estadoTexto === "Borrador" ? "neutral" : "publicado";

    const ok = await onGuardar({
      id: docenteEditar ? docenteEditar.id : `doc-${Date.now()}`,
      nombreCargo:
        nombreCargo.trim() || "Nuevo Docente ICC · Docente Tiempo Completo",
      especialidadJornada:
        especialidad.trim() ||
        "Ingeniería en Ciencias de la Computación · Tiempo completo",
      periodo: docenteEditar ? docenteEditar.periodo : "Nuevo · 2026",
      estadoTexto,
      estadoTipo,
      esCoordinacion,
      correo: correo.trim() || undefined,
      whatsapp: esCoordinacion ? whatsapp.trim() || undefined : undefined,
      horario: esCoordinacion ? horario.trim() || undefined : undefined,
      descripcion: esCoordinacion ? descripcion.trim() || undefined : undefined,
      fotoUrl: docenteEditar?.fotoUrl,
      fotoAlt: textoAlternativo.trim() || docenteEditar?.fotoAlt,
    }, archivoFoto, textoAlternativo);
    if (ok !== false) onCerrar();
  };

  return (
    <div className="adm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="tarjeta adm-modal-photo-card adm-modal-docente-card">
        <div className="adm-modal-photo-header">
          <div>
            <span className="adm-modal-kicker">DIRECTORIO DOCENTE</span>
            <h2 className="adm-modal-photo-title">
              {docenteEditar ? "Editar docente" : "Agregar docente"}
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
          Registra un perfil docente para el directorio oficial de Home ICC ·
          UNICAH.
        </p>

        <form onSubmit={handleSubmit} className="adm-modal-photo-form">
          <div className="adm-form-group">
            <label htmlFor="nombre-docente" className="adm-label">
              Nombre y cargo del docente *
            </label>
            <input
              id="nombre-docente"
              type="text"
              className="input-base adm-login-input"
              placeholder="Ej. Ing. Nombre Apellido · Docente ICC"
              value={nombreCargo}
              onChange={(e) => setNombreCargo(e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label htmlFor="especialidad-docente" className="adm-label">
              Especialidad y cátedras que imparte *
            </label>
            <textarea
              id="especialidad-docente"
              rows={3}
              className="input-base adm-login-input adm-textarea"
              placeholder="Describe la especialidad académica, líneas de investigación y asignaturas principales."
              value={especialidad}
              onChange={(e) => setEspecialidad(e.target.value)}
            />
          </div>

          <div className="adm-hero-grid-2">
            <div className="adm-form-group">
              <label htmlFor="tamano-tarjeta-doc" className="adm-label">
                Ubicación en /docentes
              </label>
              <select
                id="tamano-tarjeta-doc"
                className="input-base adm-login-input"
                value={esCoordinacion ? "coordinacion" : "claustro"}
                onChange={(e) => setEsCoordinacion(e.target.value === "coordinacion")}
              >
                <option value="claustro">Claustro docente</option>
                <option value="coordinacion">Coordinación Académica (Principal)</option>
              </select>
            </div>

            <div className="adm-form-group">
              <label htmlFor="estado-doc" className="adm-label">
                Estado
              </label>
              <select
                id="estado-doc"
                className="input-base adm-login-input"
                value={estadoTexto}
                onChange={(e) => setEstadoTexto(e.target.value)}
              >
                <option value="Borrador">Borrador</option>
                <option value="Publicado">Publicado</option>
                <option value="Destacada">Destacada</option>
              </select>
            </div>
          </div>

          <div className="adm-form-group">
            <label htmlFor="correo-docente" className="adm-label">
              Correo institucional
            </label>
            <input
              id="correo-docente"
              type="email"
              className="input-base adm-login-input"
              placeholder="Ej. docente@unicah.edu"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          {esCoordinacion && (
            <>
              <div className="adm-hero-grid-2">
                <div className="adm-form-group">
                  <label htmlFor="whatsapp-docente" className="adm-label">
                    WhatsApp de coordinación
                  </label>
                  <input
                    id="whatsapp-docente"
                    type="text"
                    className="input-base adm-login-input"
                    placeholder="Ej. 50495000563"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </div>

                <div className="adm-form-group">
                  <label htmlFor="horario-docente" className="adm-label">
                    Horario y ubicación
                  </label>
                  <input
                    id="horario-docente"
                    type="text"
                    className="input-base adm-login-input"
                    placeholder="Ej. Edificio de Ingenierías · Lun a Vie 08:00 – 17:00"
                    value={horario}
                    onChange={(e) => setHorario(e.target.value)}
                  />
                </div>
              </div>

              <div className="adm-form-group">
                <label htmlFor="descripcion-docente" className="adm-label">
                  Descripción de Coordinación
                </label>
                <textarea
                  id="descripcion-docente"
                  rows={2}
                  className="input-base adm-login-input adm-textarea"
                  placeholder="Resumen del rol de dirección académica y acompañamiento a estudiantes."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="adm-form-group">
            <span className="adm-label">Fotografía institucional *</span>
            <div
              className={`adm-file-upload-bar ${
                arrastre.arrastrando ? "zona-arrastre-activa" : ""
              }`}
              {...arrastre.zonaProps}
            >
              <div className="adm-file-upload-info">
                <strong className="adm-file-upload-name">{nombreFoto}</strong>
                <span className="adm-file-upload-hint">
                  Arrastra la foto aquí · JPG, PNG o WEBP · Máximo 10 MB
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

          <div className="adm-form-group">
            <label htmlFor="alt-docente" className="adm-label">
              Texto alternativo *
            </label>
            <input
              id="alt-docente"
              type="text"
              className="input-base adm-login-input"
              placeholder="Describe la fotografía del docente"
              value={textoAlternativo}
              onChange={(e) => setTextoAlternativo(e.target.value)}
            />
          </div>

          <div className="adm-modal-footnotes">
            <span>
              El perfil docente se mostrará en la sección Docentes y Plan al
              publicarse.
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
              {guardando ? "Guardando..." : docenteEditar ? "Guardar cambios" : "Agregar docente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
