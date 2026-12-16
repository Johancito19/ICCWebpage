"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { MiembroJuntaAdmin, TextoSeccion, TipoEstadoSeccion } from "@/data/admin-base";
import ModalMiembroJunta from "@/components/admin/ModalMiembroJunta";
import ModalTextoSeccion from "@/components/admin/ModalTextoSeccion";
import { AvisoPanel, useAccionPanel } from "@/components/admin/AvisoPanel";
import {
  eliminarMiembroJunta,
  guardarMiembroJunta,
  guardarTextoSeccion,
} from "@/lib/acciones/contenido";
import { subirArchivoPortal } from "@/lib/supabase/subir";

function nombreFotografia(valor: string): string {
  const texto = valor.trim();
  if (!texto) return "Sin fotografía asignada";
  if (!/^https?:\/\//i.test(texto) && !texto.startsWith("/")) return texto;
  const archivo = texto.split(/[?#]/)[0].split("/").pop() ?? "";
  let nombre = archivo;
  try {
    nombre = decodeURIComponent(archivo);
  } catch {}
  return nombre.replace(/^\d{10,}-/, "") || "Fotografía cargada";
}

const CLASE_BADGE: Record<TipoEstadoSeccion, string> = {
  publicado: "adm-badge-publicado",
  pendiente: "adm-badge-pendiente",
  neutral: "adm-badge-neutral",
};

interface GestorAsociacionProps {
  juntaInicial: MiembroJuntaAdmin[];
  presentacionInicial: TextoSeccion;
  abrirNuevo: boolean;
  esCoordinador: boolean;
  supabaseActivo: boolean;
}

export default function GestorAsociacion({
  juntaInicial,
  presentacionInicial,
  abrirNuevo,
  esCoordinador,
  supabaseActivo,
}: GestorAsociacionProps) {
  const router = useRouter();

  const [busqueda, setBusqueda] = useState("");
  const [junta, setJunta] = useState<MiembroJuntaAdmin[]>(juntaInicial);
  const [modalMiembroAbierto, setModalMiembroAbierto] = useState(abrirNuevo);
  const [miembroEditar, setMiembroEditar] = useState<MiembroJuntaAdmin | null>(
    null
  );
  const [presentacion, setPresentacion] = useState<TextoSeccion>(presentacionInicial);
  const [modalTextoAbierto, setModalTextoAbierto] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const { ejecutar, pendiente, aviso, mostrarError, cerrarAviso } = useAccionPanel();
  const ocupado = pendiente || subiendo;

  const [nuevoAnterior, setNuevoAnterior] = useState(abrirNuevo);
  if (abrirNuevo !== nuevoAnterior) {
    setNuevoAnterior(abrirNuevo);
    if (abrirNuevo) {
      setMiembroEditar(null);
      setModalMiembroAbierto(true);
    }
  }

  useEffect(() => {
    if (abrirNuevo) router.replace("/admin/asociacion");
  }, [abrirNuevo, router]);

  useEffect(() => {
    const handleTopbarSearch = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.classList.contains("adm-search-input")) {
        setBusqueda(target.value);
      }
    };

    document.addEventListener("input", handleTopbarSearch);
    return () => document.removeEventListener("input", handleTopbarSearch);
  }, []);

  const handleAbrirEditarMiembro = (miembro: MiembroJuntaAdmin) => {
    setMiembroEditar(miembro);
    setModalMiembroAbierto(true);
  };

  const handleGuardarMiembro = async (
    miembroGuardado: MiembroJuntaAdmin,
    archivoFoto: File | null
  ): Promise<boolean> => {
    let miembro = miembroGuardado;
    if (archivoFoto && supabaseActivo) {
      setSubiendo(true);
      const subida = await subirArchivoPortal(archivoFoto, "junta");
      setSubiendo(false);
      if (!subida.ok) {
        mostrarError(subida.error);
        return false;
      }
      miembro = { ...miembro, fotografia: subida.url, fotoPreviewUrl: subida.url };
    }

    return ejecutar(
      () => guardarMiembroJunta(miembro),
      (guardado) =>
        setJunta((prev) => {
          const existe = prev.some((m) => m.id === miembro.id);
          if (existe) return prev.map((m) => (m.id === miembro.id ? guardado : m));
          return [...prev, guardado];
        }),
      "Integrante guardado."
    );
  };

  const handleGuardarPresentacion = (texto: TextoSeccion) =>
    ejecutar(
      () => guardarTextoSeccion("asociacion", texto),
      (guardado) => setPresentacion(guardado),
      "Presentación de la Asociación publicada."
    );

  const handleEliminarMiembro = (miembro: MiembroJuntaAdmin) => {
    if (!window.confirm(`¿Eliminar a "${miembro.nombre}" de la Junta Directiva?`)) return;
    ejecutar(
      () => eliminarMiembroJunta(miembro.id),
      () => setJunta((prev) => prev.filter((m) => m.id !== miembro.id)),
      "Integrante eliminado."
    );
  };

  const termino = busqueda.trim().toLowerCase();

  const juntaFiltrada = junta.filter(
    (m) =>
      m.nombre.toLowerCase().includes(termino) ||
      m.cargo.toLowerCase().includes(termino) ||
      m.enfoque.toLowerCase().includes(termino)
  );

  return (
    <main className="adm-asoc-page">
      <section className="tarjeta adm-asoc-intro-card" aria-labelledby="asoc-intro-titulo">
        <div className="adm-asoc-intro-info">
          <span className="adm-asoc-role-kicker">Presentación · Página Asociación</span>
          <h2 className="adm-docente-name" id="asoc-intro-titulo">
            {presentacion.titulo}
          </h2>
          {presentacion.subtitulo && (
            <p className="adm-asoc-intro-sub">{presentacion.subtitulo}</p>
          )}
          <p className="adm-docente-desc adm-asoc-intro-desc">{presentacion.descripcion}</p>
        </div>

        <button
          type="button"
          className="adm-btn-secondary adm-btn-edit"
          onClick={() => setModalTextoAbierto(true)}
        >
          Editar texto
        </button>
      </section>

      <section className="tarjeta adm-docentes-card">
        <div className="adm-docentes-header">
          <div>
            <h2 className="adm-docentes-title">
              Integrantes de Junta Directiva 2026 visibles en el portal
            </h2>
          </div>

          <span className="adm-docentes-sort">Orden: Jerarquía directiva</span>
        </div>

        <div className="adm-docentes-list">
          {juntaFiltrada.map((miembro) => (
            <article key={miembro.id} className="adm-docente-row">
              <div className="adm-docente-left">
                <div className="adm-asoc-avatar" aria-hidden="true">
                  {miembro.fotoPreviewUrl ? (
                    <img
                      src={miembro.fotoPreviewUrl}
                      alt=""
                      className="adm-asoc-avatar-img"
                    />
                  ) : (
                    miembro.iniciales
                  )}
                </div>
                <div className="adm-docente-info">
                  <span className="adm-asoc-role-kicker">{miembro.cargo}</span>
                  <h3 className="adm-docente-name">{miembro.nombre}</h3>
                  <p className="adm-docente-desc">
                    {miembro.anioCarrera} · {miembro.enfoque} · Foto:{" "}
                    {nombreFotografia(miembro.fotografia)}
                  </p>
                </div>
              </div>

              <div className="adm-docente-actions">
                <span className="adm-section-date">{miembro.periodo}</span>

                <span
                  className={`badge-estado ${CLASE_BADGE[miembro.estadoTipo]}`}
                >
                  ● {miembro.estadoTexto}
                </span>

                <button
                  type="button"
                  className="adm-btn-secondary adm-btn-edit"
                  onClick={() => handleAbrirEditarMiembro(miembro)}
                >
                  Editar
                </button>

                {esCoordinador && (
                  <button
                    type="button"
                    className="adm-btn-secondary adm-btn-edit"
                    onClick={() => handleEliminarMiembro(miembro)}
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

      {modalTextoAbierto && (
        <ModalTextoSeccion
          etiqueta="ASOCIACIÓN ESTUDIANTIL"
          titulo="Editar presentación"
          descripcion="Texto que acompaña la fotografía en la página Asociación."
          textoInicial={presentacion}
          guardando={ocupado}
          onCerrar={() => setModalTextoAbierto(false)}
          onGuardar={handleGuardarPresentacion}
        />
      )}

      {modalMiembroAbierto && (
        <ModalMiembroJunta
          abierto
          miembroEditar={miembroEditar}
          guardando={ocupado}
          onCerrar={() => setModalMiembroAbierto(false)}
          onGuardar={handleGuardarMiembro}
        />
      )}

      <AvisoPanel aviso={aviso} onCerrar={cerrarAviso} />
    </main>
  );
}
