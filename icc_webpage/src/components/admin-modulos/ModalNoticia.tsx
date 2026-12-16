"use client";

import { useState } from "react";
import { useArrastrarArchivo } from "@/components/admin/useArrastrarArchivo";
import { NoticiaAdmin, EstadoContenidoAdmin } from "@/data/admin-modulos";

interface ModalNoticiaProps {
  abierto: boolean;
  noticiaEditar: NoticiaAdmin | null;
  onCerrar: () => void;
  onGuardar: (noticia: NoticiaAdmin, archivoFoto: File | null) => void | boolean | Promise<boolean>;
  guardando?: boolean;
}

const ESTADO_INICIAL: NoticiaAdmin = {
  id: "",
  titulo: "",
  resumen: "",
  categoria: "",
  fechaPublicacion: "",
  fotografia: "",
  textoAlternativo: "",
  estado: "borrador",
  destacada: false,
};

function aFormatoInputDate(fecha: string): string {
  if (!fecha) return "";
  if (fecha.includes("/")) {
    const [dia, mes, anio] = fecha.split("/");
    if (dia && mes && anio) {
      return `${anio}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
    }
  }
  return fecha;
}

function aFormatoVisible(fecha: string): string {
  if (!fecha) return "";
  if (fecha.includes("-")) {
    const [anio, mes, dia] = fecha.split("-");
    if (anio && mes && dia) {
      return `${dia}/${mes}/${anio}`;
    }
  }
  return fecha;
}

export default function ModalNoticia({
  abierto,
  noticiaEditar,
  onCerrar,
  onGuardar,
  guardando = false,
}: ModalNoticiaProps) {
  const [formulario, setFormulario] = useState<NoticiaAdmin>(() =>
    noticiaEditar
      ? {
          ...noticiaEditar,
          fechaPublicacion: aFormatoInputDate(noticiaEditar.fechaPublicacion),
        }
      : ESTADO_INICIAL
  );
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const arrastre = useArrastrarArchivo({
    aceptar: "image/png,image/jpeg,image/webp",
    onArchivo: (archivo) => {
      setArchivoFoto(archivo);
      setFormulario((prev) => ({ ...prev, fotografia: archivo.name }));
    },
  });

  if (!abierto) return null;

  const actualizarCampo = (
    campo: keyof NoticiaAdmin,
    valor: string | boolean
  ) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  const guardarNoticia = async (estado: EstadoContenidoAdmin) => {
    if (guardando) return;
    if (
      !formulario.titulo.trim() ||
      !formulario.resumen.trim() ||
      !formulario.categoria.trim() ||
      !formulario.fechaPublicacion
    ) {
      alert("Completa todos los campos obligatorios.");
      return;
    }

    const noticiaGuardada: NoticiaAdmin = {
      ...formulario,
      id: formulario.id || `noticia-${Date.now()}`,
      fechaPublicacion: aFormatoVisible(formulario.fechaPublicacion),
      estado,
    };

    const ok = await onGuardar(noticiaGuardada, archivoFoto);
    if (ok !== false) onCerrar();
  };

  return (
    <div
      className="am-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onCerrar}
    >
      <div
        className="am-modal am-modal-noticia"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="am-modal-header">
          <div>
            <span className="am-modal-kicker">ACTUALIDAD ICC</span>
            <h2>{noticiaEditar ? "Editar noticia" : "Nueva noticia"}</h2>
            <p>
              {noticiaEditar
                ? "Actualiza el contenido y la publicación de esta noticia."
                : "Comparte las novedades de la carrera en Home ICC · UNICAH."}
            </p>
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

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void guardarNoticia("publicado");
          }}
        >
          <div className="am-form-body">
            <label className="am-field">
              <span>Título de la noticia *</span>
              <input
                type="text"
                value={formulario.titulo}
                onChange={(e) => actualizarCampo("titulo", e.target.value)}
                placeholder="Escribe el título de la noticia"
                required
              />
            </label>

            <label className="am-field">
              <span>Resumen *</span>
              <textarea
                rows={4}
                value={formulario.resumen}
                onChange={(e) => actualizarCampo("resumen", e.target.value)}
                placeholder="Escribe el texto que se mostrará debajo del título en Home."
                required
              />
            </label>

            <div className="am-form-row">
              <label className="am-field">
                <span>Categoría *</span>
                <select
                  value={formulario.categoria}
                  onChange={(e) => actualizarCampo("categoria", e.target.value)}
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  <option value="Institucional">Institucional</option>
                  <option value="Académica">Académica</option>
                  <option value="Tecnología">Tecnología</option>
                  <option value="Eventos">Eventos</option>
                  <option value="Comunidad">Comunidad</option>
                </select>
              </label>

              <label className="am-field">
                <span>Fecha de publicación *</span>
                <input
                  type="date"
                  value={formulario.fechaPublicacion}
                  onChange={(e) =>
                    actualizarCampo("fechaPublicacion", e.target.value)
                  }
                  required
                />
              </label>
            </div>

            <div className="am-field">
              <span>Fotografía de portada *</span>

              <div
                className={`am-upload-box ${arrastre.arrastrando ? "zona-arrastre-activa" : ""}`}
                {...arrastre.zonaProps}
              >
                <div className="am-upload-text">
                  <strong>
                    {archivoFoto?.name ||
                      (formulario.fotografia
                        ? formulario.fotografia.split("/").pop()
                        : "") ||
                      "Ningún archivo seleccionado"}
                  </strong>
                  <small>Arrastra la imagen aquí · JPG, PNG o WEBP · Máximo 10 MB</small>
                </div>

                <label className="am-upload-button">
                  Subir fotografía
                  <input type="file" {...arrastre.inputProps} />
                </label>
              </div>
              {arrastre.error && (
                <span className="zona-arrastre-error" role="alert">
                  {arrastre.error}
                </span>
              )}
            </div>

            <label className="am-field">
              <span>Texto alternativo de la fotografía *</span>
              <input
                type="text"
                value={formulario.textoAlternativo}
                onChange={(e) =>
                  actualizarCampo("textoAlternativo", e.target.value)
                }
                placeholder="Describe brevemente la fotografía"
                required
              />
            </label>

            <div className="am-form-row">
              <label className="am-field">
                <span>Estado</span>
                <select
                  value={formulario.estado}
                  onChange={(e) =>
                    actualizarCampo(
                      "estado",
                      e.target.value as EstadoContenidoAdmin
                    )
                  }
                >
                  <option value="borrador">Borrador</option>
                  <option value="publicado">Publicado</option>
                </select>
              </label>

              <label className="am-field">
                <span>Destacar en Home</span>
                <select
                  value={formulario.destacada ? "si" : "no"}
                  onChange={(e) =>
                    actualizarCampo("destacada", e.target.value === "si")
                  }
                >
                  <option value="no">No</option>
                  <option value="si">Sí · Noticia destacada</option>
                </select>
              </label>
            </div>

            <p className="am-form-note">* Campos obligatorios</p>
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
              className="am-btn-secondary"
              onClick={() => void guardarNoticia("borrador")}
              disabled={guardando}
            >
              Guardar borrador
            </button>

            <button type="submit" className="am-btn-primary" disabled={guardando}>
              {guardando
                ? "Guardando..."
                : noticiaEditar
                  ? "Guardar cambios"
                  : "Publicar noticia"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}