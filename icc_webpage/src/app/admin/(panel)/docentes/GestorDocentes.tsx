"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type {
  PerfilDocenteAdmin,
  DocumentoPlanEstudios,
  TipoEstadoSeccion,
} from "@/data/admin-base";
import ModalDocente from "@/components/admin/ModalDocente";
import ModalPlanEstudio from "@/components/admin/ModalPlanEstudio";
import { AvisoPanel, useAccionPanel } from "@/components/admin/AvisoPanel";
import {
  eliminarDocente,
  guardarDocente as guardarDocenteAccion,
  guardarPlanEstudios,
} from "@/lib/acciones/contenido";
import { subirArchivoPortal, type CarpetaPortal } from "@/lib/supabase/subir";
import { esUrlImagen } from "@/lib/imagenes";

const CLASE_BADGE_DOCENTE: Record<TipoEstadoSeccion, string> = {
  publicado: "adm-badge-publicado",
  pendiente: "adm-badge-pendiente",
  neutral: "adm-badge-neutral",
};

interface GestorDocentesProps {
  docentesIniciales: PerfilDocenteAdmin[];
  planInicial: DocumentoPlanEstudios;
  /** true cuando se llega con ?nuevo=1 (botón del Topbar). */
  abrirNuevo: boolean;
  esCoordinador: boolean;
  supabaseActivo: boolean;
}

/** "Versión 2026 · 1.5 MB · Descarga pública" */
function detallePdf(archivo: File): string {
  const mb = (archivo.size / (1024 * 1024)).toFixed(1);
  return `Versión ${new Date().getFullYear()} · ${mb} MB · Descarga pública`;
}

export default function GestorDocentes({
  docentesIniciales,
  planInicial,
  abrirNuevo,
  esCoordinador,
  supabaseActivo,
}: GestorDocentesProps) {
  const router = useRouter();

  const [docentes, setDocentes] = useState<PerfilDocenteAdmin[]>(docentesIniciales);
  const [planEstudios, setPlanEstudios] = useState<DocumentoPlanEstudios>(planInicial);
  const [modalDocenteAbierto, setModalDocenteAbierto] = useState(abrirNuevo);
  const [docenteEditar, setDocenteEditar] =
    useState<PerfilDocenteAdmin | null>(null);
  const [modalPlanAbierto, setModalPlanAbierto] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const { ejecutar, pendiente, aviso, mostrarError, cerrarAviso } = useAccionPanel();
  const ocupado = pendiente || subiendo;

  // Si ya estabas en esta página y llega "?nuevo=1" desde el Topbar, abrir el modal.
  // (Patrón de React para ajustar estado cuando cambia una prop, sin efecto.)
  const [nuevoAnterior, setNuevoAnterior] = useState(abrirNuevo);
  if (abrirNuevo !== nuevoAnterior) {
    setNuevoAnterior(abrirNuevo);
    if (abrirNuevo) {
      setDocenteEditar(null);
      setModalDocenteAbierto(true);
    }
  }

  // Limpia "?nuevo=1" de la URL (el modal ya se abrió con el estado inicial).
  useEffect(() => {
    if (abrirNuevo) router.replace("/admin/docentes");
  }, [abrirNuevo, router]);

  /** Sube el archivo a Storage. Devuelve la URL, o null si falla o no hay Supabase. */
  const subir = async (archivo: File, carpeta: CarpetaPortal): Promise<string | null | false> => {
    if (!supabaseActivo) return null;
    setSubiendo(true);
    const subida = await subirArchivoPortal(archivo, carpeta);
    setSubiendo(false);
    if (!subida.ok) {
      mostrarError(subida.error);
      return false;
    }
    return subida.url;
  };

  const handleAbrirEditarDocente = (docente: PerfilDocenteAdmin) => {
    setDocenteEditar(docente);
    setModalDocenteAbierto(true);
  };

  const handleGuardarDocente = async (
    docenteGuardado: PerfilDocenteAdmin,
    archivoFoto: File | null,
    textoAlternativo: string
  ): Promise<boolean> => {
    let foto: { url: string; textoAlternativo: string } | null = null;
    let docenteConFoto = docenteGuardado;

    if (archivoFoto) {
      if (supabaseActivo) {
        const url = await subir(archivoFoto, "docentes");
        if (url === false) return false;
        if (url) {
          foto = { url, textoAlternativo };
          docenteConFoto = { ...docenteGuardado, fotoUrl: url, fotoAlt: textoAlternativo };
        }
      } else {
        const preview = URL.createObjectURL(archivoFoto);
        docenteConFoto = { ...docenteGuardado, fotoUrl: preview, fotoAlt: textoAlternativo };
      }
    }

    return ejecutar(
      () => guardarDocenteAccion(docenteConFoto, foto),
      (guardado) =>
        setDocentes((prev) => {
          const existe = prev.some((d) => d.id === docenteConFoto.id);
          if (existe) return prev.map((d) => (d.id === docenteConFoto.id ? guardado : d));
          return [...prev, guardado];
        }),
      "Perfil docente guardado."
    );
  };

  const handleEliminarDocente = (docente: PerfilDocenteAdmin) => {
    if (!window.confirm(`¿Eliminar el perfil "${docente.nombreCargo}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    ejecutar(
      () => eliminarDocente(docente.id),
      () => setDocentes((prev) => prev.filter((d) => d.id !== docente.id)),
      "Perfil docente eliminado."
    );
  };

  const handleGuardarPlan = async (
    nuevoPlan: DocumentoPlanEstudios,
    archivo: File | null
  ): Promise<boolean> => {
    let url: string | null = null;
    if (archivo) {
      const subida = await subir(archivo, "documentos");
      if (subida === false) return false;
      url = subida;
    }

    return ejecutar(
      () =>
        guardarPlanEstudios({
          nombreArchivo: nuevoPlan.nombreArchivo,
          url,
          detalle: archivo ? detallePdf(archivo) : nuevoPlan.detalle,
        }),
      (guardado) => setPlanEstudios(guardado),
      "Plan de estudios actualizado."
    );
  };

  return (
    <main className="adm-docentes-grid">
      {/* Columna izquierda: Perfiles docentes visibles en Home ICC */}
      <section className="tarjeta adm-docentes-card">
        <div className="adm-docentes-header">
          <div>
            <h2 className="adm-docentes-title">
              Perfiles docentes visibles en Home ICC
            </h2>
          </div>

          <span className="adm-docentes-sort">
            Orden: Coordinación primero
          </span>
        </div>

        <div className="adm-docentes-list">
          {docentes.map((docente) => (
            <article key={docente.id} className="adm-docente-row">
              <div className="adm-docente-left">
                <div className="adm-docente-thumb" aria-hidden="true">
                  {esUrlImagen(docente.fotoUrl) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={docente.fotoUrl} alt="" />
                  )}
                </div>
                <div className="adm-docente-info">
                  <h3 className="adm-docente-name">{docente.nombreCargo}</h3>
                  <p className="adm-docente-desc">
                    {docente.especialidadJornada}
                  </p>
                </div>
              </div>

              <div className="adm-docente-actions">
                <span className="adm-section-date">{docente.periodo}</span>

                <span
                  className={`badge-estado ${CLASE_BADGE_DOCENTE[docente.estadoTipo]}`}
                >
                  ● {docente.estadoTexto}
                </span>

                <button
                  type="button"
                  className="adm-btn-secondary adm-btn-edit"
                  onClick={() => handleAbrirEditarDocente(docente)}
                >
                  Editar
                </button>

                {esCoordinador && (
                  <button
                    type="button"
                    className="adm-btn-secondary adm-btn-edit"
                    onClick={() => handleEliminarDocente(docente)}
                    disabled={ocupado}
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Columna derecha: Plan de Estudios ICC vigente */}
      <aside className="tarjeta adm-plan-card">
        <div className="adm-plan-header">
          <h3 className="adm-docentes-title">Plan de Estudios ICC vigente</h3>
          <p className="adm-plan-subtitle">
            Resumen oficial de periodos, asignaturas y documento PDF descargable
            en Home ICC.
          </p>
        </div>

        <div className="adm-plan-doc-box">
          <span className="adm-plan-doc-kicker">{planEstudios.etiqueta}</span>
          <strong className="adm-plan-doc-name">
            {planEstudios.nombreArchivo}
          </strong>
          <span className="adm-plan-doc-meta">{planEstudios.detalle}</span>
        </div>

        {esCoordinador ? (
          <button
            type="button"
            className="btn-amarillo adm-btn-full"
            onClick={() => setModalPlanAbierto(true)}
          >
            + Plan de Estudio
          </button>
        ) : (
          <p className="adm-plan-subtitle">
            Solo el Coordinador puede reemplazar el plan de estudios.
          </p>
        )}
      </aside>

      {modalDocenteAbierto && (
        <ModalDocente
          abierto
          docenteEditar={docenteEditar}
          guardando={ocupado}
          onCerrar={() => setModalDocenteAbierto(false)}
          onGuardar={handleGuardarDocente}
        />
      )}

      {modalPlanAbierto && (
        <ModalPlanEstudio
          abierto
          planActual={planEstudios}
          guardando={ocupado}
          onCerrar={() => setModalPlanAbierto(false)}
          onGuardar={handleGuardarPlan}
        />
      )}

      <AvisoPanel aviso={aviso} onCerrar={cerrarAviso} />
    </main>
  );
}
