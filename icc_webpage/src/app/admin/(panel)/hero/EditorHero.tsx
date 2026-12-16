"use client";

import { useState } from "react";
import type {
  DatosHeroEditor,
  DatosCifrasEditor,
  DatosFotografiaPortada,
  TextoSeccion,
} from "@/data/admin-base";
import ModalReemplazarFoto from "@/components/admin/ModalReemplazarFoto";
import { AvisoPanel, useAccionPanel } from "@/components/admin/AvisoPanel";
import {
  guardarCifras,
  guardarFotoHero,
  guardarHero,
  guardarTextoSeccion,
} from "@/lib/acciones/contenido";
import { subirArchivoPortal } from "@/lib/supabase/subir";

interface EditorHeroProps {
  heroInicial: DatosHeroEditor;
  cifrasIniciales: DatosCifrasEditor;
  fotoInicial: DatosFotografiaPortada;
  quienesInicial: TextoSeccion;
  supabaseActivo: boolean;
}

export default function EditorHero({
  heroInicial,
  cifrasIniciales,
  fotoInicial,
  quienesInicial,
  supabaseActivo,
}: EditorHeroProps) {
  const [hero, setHero] = useState<DatosHeroEditor>(heroInicial);
  const [cifras, setCifras] = useState<DatosCifrasEditor>(cifrasIniciales);
  const [quienes, setQuienes] = useState<TextoSeccion>(quienesInicial);
  const [fotoPortada, setFotoPortada] = useState<DatosFotografiaPortada>(fotoInicial);
  const [modalFotoAbierto, setModalFotoAbierto] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const { ejecutar, pendiente, aviso, mostrarError, cerrarAviso } = useAccionPanel();

  const camposVacios = Object.values(hero).some((v) => !v.trim());
  const quienesIncompleto = !quienes.titulo.trim() || !quienes.descripcion.trim();

  const handleGuardar = () => {
    if (camposVacios) {
      mostrarError("Completa todos los textos y botones de portada antes de guardar.");
      return;
    }
    if (quienesIncompleto) {
      mostrarError("Completa el título y la descripción de la sección Quiénes somos.");
      return;
    }
    ejecutar(async () => {
      const rHero = await guardarHero(hero);
      if (!rHero.ok) return rHero;
      const rCifras = await guardarCifras(cifras);
      if (!rCifras.ok) return rCifras;
      return guardarTextoSeccion("quienes_somos", quienes);
    }, undefined, "Hero, Quiénes somos y cifras publicados en Home.");
  };

  const handleQuienesChange = (campo: keyof TextoSeccion, valor: string) => {
    setQuienes((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleGuardarFoto = async (
    nuevaFoto: DatosFotografiaPortada,
    archivo: File | null
  ) => {
    let url: string | null = null;

    if (archivo && supabaseActivo) {
      setSubiendoFoto(true);
      const subida = await subirArchivoPortal(archivo, "hero");
      setSubiendoFoto(false);
      if (!subida.ok) {
        mostrarError(subida.error);
        return;
      }
      url = subida.url;
    }

    const ok = await ejecutar(
      () => guardarFotoHero({ url, textoAlternativo: nuevaFoto.textoAlternativo }),
      () => setFotoPortada(nuevaFoto),
      "Fotografía de portada actualizada."
    );
    if (ok) setModalFotoAbierto(false);
  };

  const handleHeroChange = (campo: keyof DatosHeroEditor, valor: string) => {
    setHero((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleCifraChange = (campo: keyof DatosCifrasEditor, valor: string) => {
    setCifras((prev) => ({ ...prev, [campo]: valor }));
  };

  return (
    <main className="adm-hero-editor">
      <section className="tarjeta adm-hero-form-card">
        <div className="adm-hero-block">
          <h2 className="adm-hero-section-title">
            Textos y botones de portada
          </h2>

          <div className="adm-hero-grid-2">
            <div className="adm-form-group">
              <label htmlFor="antetitulo" className="adm-label">
                Antetítulo de categoría
              </label>
              <input
                id="antetitulo"
                type="text"
                className="input-base adm-login-input"
                value={hero.antetitulo}
                onChange={(e) => handleHeroChange("antetitulo", e.target.value)}
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="subtitulo" className="adm-label">
                Subtítulo del Hero
              </label>
              <input
                id="subtitulo"
                type="text"
                className="input-base adm-login-input"
                value={hero.subtitulo}
                onChange={(e) => handleHeroChange("subtitulo", e.target.value)}
              />
            </div>
          </div>

          <div className="adm-form-group">
            <label htmlFor="titular" className="adm-label">
              Titular principal editable (H1 Display)
            </label>
            <input
              id="titular"
              type="text"
              className="input-base adm-login-input"
              value={hero.titular}
              onChange={(e) => handleHeroChange("titular", e.target.value)}
            />
          </div>

          <div className="adm-hero-grid-2">
            <div className="adm-form-group">
              <label htmlFor="botonPrimario" className="adm-label">
                Botón primario (Amarillo)
              </label>
              <input
                id="botonPrimario"
                type="text"
                className="input-base adm-login-input"
                value={hero.botonPrimario}
                onChange={(e) =>
                  handleHeroChange("botonPrimario", e.target.value)
                }
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="botonSecundario" className="adm-label">
                Botón secundario (Outline)
              </label>
              <input
                id="botonSecundario"
                type="text"
                className="input-base adm-login-input"
                value={hero.botonSecundario}
                onChange={(e) =>
                  handleHeroChange("botonSecundario", e.target.value)
                }
              />
            </div>
          </div>
        </div>

        <hr className="adm-hero-divider" />

        <div className="adm-hero-block">
          <h2 className="adm-hero-section-title">Sección Quiénes somos</h2>
          <p className="adm-hero-subhint">
            Texto que acompaña la fotografía de estudiantes en Home
          </p>

          <div className="adm-form-group">
            <label htmlFor="quienes-titulo" className="adm-label">
              Título de la sección
            </label>
            <input
              id="quienes-titulo"
              type="text"
              className="input-base adm-login-input"
              value={quienes.titulo}
              onChange={(e) => handleQuienesChange("titulo", e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label htmlFor="quienes-subtitulo" className="adm-label">
              Subtítulo
            </label>
            <input
              id="quienes-subtitulo"
              type="text"
              className="input-base adm-login-input"
              value={quienes.subtitulo}
              onChange={(e) => handleQuienesChange("subtitulo", e.target.value)}
            />
          </div>

          <div className="adm-form-group">
            <label htmlFor="quienes-descripcion" className="adm-label">
              Descripción
            </label>
            <textarea
              id="quienes-descripcion"
              rows={4}
              className="input-base adm-login-input adm-textarea"
              value={quienes.descripcion}
              onChange={(e) => handleQuienesChange("descripcion", e.target.value)}
            />
          </div>
        </div>

        <hr className="adm-hero-divider" />

        <div className="adm-hero-block">
          <h2 className="adm-hero-section-title">Cifras clave</h2>
          <p className="adm-hero-subhint">
            Indicadores numéricos mostrados en la franja azul institucional
          </p>

          <div className="adm-hero-grid-4">
            <div className="adm-form-group">
              <label htmlFor="cifra-estudiantes" className="adm-label">
                Estudiantes
              </label>
              <input
                id="cifra-estudiantes"
                type="text"
                className="input-base adm-login-input"
                value={cifras.estudiantes}
                onChange={(e) =>
                  handleCifraChange("estudiantes", e.target.value)
                }
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="cifra-docentes" className="adm-label">
                Docentes
              </label>
              <input
                id="cifra-docentes"
                type="text"
                className="input-base adm-login-input"
                value={cifras.docentes}
                onChange={(e) => handleCifraChange("docentes", e.target.value)}
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="cifra-laboratorios" className="adm-label">
                Laboratorios
              </label>
              <input
                id="cifra-laboratorios"
                type="text"
                className="input-base adm-login-input"
                value={cifras.laboratorios}
                onChange={(e) =>
                  handleCifraChange("laboratorios", e.target.value)
                }
              />
            </div>

            <div className="adm-form-group">
              <label htmlFor="cifra-convenios" className="adm-label">
                Convenios
              </label>
              <input
                id="cifra-convenios"
                type="text"
                className="input-base adm-login-input"
                value={cifras.convenios}
                onChange={(e) => handleCifraChange("convenios", e.target.value)}
              />
            </div>
          </div>

          <div className="adm-hero-actions">
            <button
              type="button"
              className="btn-amarillo adm-hero-btn"
              onClick={handleGuardar}
              disabled={pendiente}
            >
              {pendiente ? "Guardando..." : "Guardar y publicar en Home"}
            </button>
          </div>
        </div>
      </section>

      <aside className="tarjeta adm-hero-preview-card">
        <div className="adm-preview-header">
          <h3 className="adm-preview-title">
            Vista previa en vivo · Escritorio
          </h3>
          <p className="adm-preview-subtitle">
            Así se visualizará en Home ICC · UNICAH antes de publicar.
          </p>
        </div>

        <div className="adm-preview-hero-box">
          <span className="adm-preview-kicker">— {hero.antetitulo}</span>
          <h4 className="adm-preview-heading">{hero.titular}</h4>
          <p className="adm-preview-desc">{hero.subtitulo}</p>

          <div className="adm-preview-btns">
            <span className="btn-amarillo adm-preview-btn-primary">
              {hero.botonPrimario}
            </span>
            <span className="adm-preview-btn-secondary">
              {hero.botonSecundario}
            </span>
          </div>
        </div>

        <div className="adm-preview-about-box">
          <span className="adm-preview-kicker adm-preview-kicker-dark">— Quiénes somos</span>
          <h4 className="adm-preview-about-heading">{quienes.titulo}</h4>
          {quienes.subtitulo && (
            <span className="adm-preview-about-sub">{quienes.subtitulo}</span>
          )}
          <p className="adm-preview-about-desc">{quienes.descripcion}</p>
        </div>

        <div className="adm-preview-stats-box">
          <span className="adm-preview-kicker">— ICC en perspectiva</span>
          <div className="adm-preview-stats-grid">
            <div className="adm-preview-stat-item">
              <strong className="adm-preview-stat-val">
                {cifras.estudiantes}
              </strong>
              <span className="adm-preview-stat-lbl">Estudiantes</span>
            </div>
            <div className="adm-preview-stat-item">
              <strong className="adm-preview-stat-val">
                {cifras.docentes}
              </strong>
              <span className="adm-preview-stat-lbl">Docentes</span>
            </div>
            <div className="adm-preview-stat-item">
              <strong className="adm-preview-stat-val">
                {cifras.laboratorios}
              </strong>
              <span className="adm-preview-stat-lbl">Laboratorios</span>
            </div>
            <div className="adm-preview-stat-item">
              <strong className="adm-preview-stat-val">
                {cifras.convenios}
              </strong>
              <span className="adm-preview-stat-lbl">Convenios</span>
            </div>
          </div>
        </div>

        <div className="adm-preview-photo-box">
          <strong className="adm-preview-photo-title">
            Fotografía de portada actual
          </strong>
          <span className="adm-preview-photo-meta">
            {fotoPortada.nombreArchivo} · {fotoPortada.dimensiones}
          </span>
          <div>
            <button
              type="button"
              className="adm-btn-secondary adm-preview-photo-btn"
              onClick={() => setModalFotoAbierto(true)}
            >
              Reemplazar fotografía
            </button>
          </div>
        </div>
      </aside>

      {modalFotoAbierto && (
        <ModalReemplazarFoto
          abierto
          fotoActual={fotoPortada}
          guardando={subiendoFoto || pendiente}
          onCerrar={() => setModalFotoAbierto(false)}
          onGuardar={handleGuardarFoto}
        />
      )}

      <AvisoPanel aviso={aviso} onCerrar={cerrarAviso} />
    </main>
  );
}
