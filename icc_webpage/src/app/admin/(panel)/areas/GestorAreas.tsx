"use client";

import "@/styles/admin-modulos.css";

import { useState, useEffect } from "react";
import type { AreaAdmin, AliadoAdmin } from "@/data/admin-modulos";
import ModalArea from "@/components/admin-modulos/ModalArea";
import ModalAliado from "@/components/admin-modulos/ModalAliado";
import { AvisoPanel, useAccionPanel } from "@/components/admin/AvisoPanel";
import {
  eliminarAliado,
  guardarAliado as guardarAliadoAccion,
  guardarArea as guardarAreaAccion,
  reordenarAreas,
} from "@/lib/acciones/contenido";
import { subirArchivoPortal, type CarpetaPortal } from "@/lib/supabase/subir";
import { esUrlImagen } from "@/lib/imagenes";

type TabAreas = "areas" | "docentes" | "plan" | "aliados";

interface GestorAreasProps {
  areasIniciales: AreaAdmin[];
  aliadosIniciales: AliadoAdmin[];
  esCoordinador: boolean;
  supabaseActivo: boolean;
}

export default function GestorAreas({
  areasIniciales,
  aliadosIniciales,
  esCoordinador,
  supabaseActivo,
}: GestorAreasProps) {
  const [areas, setAreas] = useState<AreaAdmin[]>(areasIniciales);
  const [aliados, setAliados] = useState<AliadoAdmin[]>(aliadosIniciales);
  const [subiendo, setSubiendo] = useState(false);
  const { ejecutar, pendiente, aviso, mostrarError, cerrarAviso } = useAccionPanel();
  const ocupado = pendiente || subiendo;

  /** Sube el archivo a Storage (si Supabase está activo). Devuelve URL, nombre o null si falla. */
  const prepararArchivo = async (
    archivo: File,
    carpeta: CarpetaPortal
  ): Promise<string | null> => {
    if (!supabaseActivo) return URL.createObjectURL(archivo);
    setSubiendo(true);
    const subida = await subirArchivoPortal(archivo, carpeta);
    setSubiendo(false);
    if (!subida.ok) {
      mostrarError(subida.error);
      return null;
    }
    return subida.url;
  };
  const [tabActiva, setTabActiva] = useState<TabAreas>("areas");
  const [busqueda, setBusqueda] = useState("");
  const [reordenando, setReordenando] = useState(false);

  const [modalAreaAbierto, setModalAreaAbierto] = useState(false);
  const [modalAliadoAbierto, setModalAliadoAbierto] = useState(false);
  const [areaEditar, setAreaEditar] = useState<AreaAdmin | null>(null);
  const [slotSeleccionado, setSlotSeleccionado] = useState<number | null>(null);

  useEffect(() => {
    const handleTopbarClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(".adm-topbar-btn-primary")) {
        e.preventDefault();
        setAreaEditar(null);
        setModalAreaAbierto(true);
      }
    };

    const handleTopbarSearch = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.classList.contains("adm-search-input")) {
        setBusqueda(target.value);
      }
    };

    document.addEventListener("click", handleTopbarClick);
    document.addEventListener("input", handleTopbarSearch);

    return () => {
      document.removeEventListener("click", handleTopbarClick);
      document.removeEventListener("input", handleTopbarSearch);
    };
  }, []);

  const posicionesOcupadas = aliados.map((aliado) => aliado.posicion);

  const posicionDisponible =
    slotSeleccionado ??
    [1, 2, 3, 4, 5, 6].find(
      (posicion) => !posicionesOcupadas.includes(posicion)
    ) ??
    6;

  const abrirEditarArea = (area: AreaAdmin) => {
    setAreaEditar(area);
    setModalAreaAbierto(true);
  };

  const guardarArea = async (
    areaGuardada: AreaAdmin,
    archivoFoto: File | null
  ): Promise<boolean> => {
    let area = areaGuardada;
    if (archivoFoto) {
      const foto = await prepararArchivo(archivoFoto, "areas");
      if (!foto) return false;
      area = { ...area, fotografia: foto };
    }

    return ejecutar(
      () => guardarAreaAccion(area),
      (guardada) =>
        setAreas((prev) => {
          const existe = prev.some((a) => a.id === area.id);
          if (existe) return prev.map((a) => (a.id === area.id ? guardada : a));
          return [...prev, guardada];
        }),
      area.estado === "Publicado" ? "Área publicada." : "Área guardada como borrador."
    );
  };

  const terminarReordenar = () => {
    ejecutar(
      () => reordenarAreas(areas.map((a) => a.id)),
      () => setReordenando(false),
      "Orden de tarjetas guardado."
    );
  };

  const moverArea = (indice: number, direccion: -1 | 1) => {
    const nuevoIndice = indice + direccion;
    if (nuevoIndice < 0 || nuevoIndice >= areas.length) return;

    setAreas((prev) => {
      const copia = [...prev];
      const [movida] = copia.splice(indice, 1);
      copia.splice(nuevoIndice, 0, movida);
      return copia;
    });
  };

  const abrirModalAliado = (posicion?: number) => {
    setSlotSeleccionado(posicion ?? null);
    setModalAliadoAbierto(true);
  };

  const guardarAliado = async (
    aliadoGuardado: AliadoAdmin,
    archivoLogo: File | null
  ): Promise<boolean> => {
    let aliado = aliadoGuardado;
    if (archivoLogo) {
      const logo = await prepararArchivo(archivoLogo, "aliados");
      if (!logo) return false;
      aliado = { ...aliado, logo };
    }

    const ok = await ejecutar(
      () => guardarAliadoAccion(aliado),
      (guardado) => setAliados((prev) => [...prev, guardado]),
      "Aliado publicado en Home."
    );
    if (ok) setSlotSeleccionado(null);
    return ok;
  };

  const quitarAliado = (aliado: AliadoAdmin) => {
    if (!window.confirm(`¿Quitar a "${aliado.nombre}" de los aliados?`)) return;
    ejecutar(
      () => eliminarAliado(aliado.id),
      () => setAliados((prev) => prev.filter((item) => item.id !== aliado.id)),
      "Aliado quitado."
    );
  };

  const areasFiltradas = areas.filter((area) =>
    area.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <main className="admm-areas-page">
      <div className="admm-tabs">
        <button
          type="button"
          className={tabActiva === "areas" ? "active" : ""}
          onClick={() => setTabActiva("areas")}
        >
          Áreas y Laboratorios ({areas.length})
        </button>

        <button
          type="button"
          className={tabActiva === "docentes" ? "active" : ""}
          onClick={() => setTabActiva("docentes")}
        >
          Docentes (24)
        </button>

        <button
          type="button"
          className={tabActiva === "plan" ? "active" : ""}
          onClick={() => setTabActiva("plan")}
        >
          Plan de Estudios
        </button>

        <button
          type="button"
          className={tabActiva === "aliados" ? "active" : ""}
          onClick={() => setTabActiva("aliados")}
        >
          Aliados de Vinculación ({aliados.length})
        </button>
      </div>

      {/* PANEL 1: EXPLORA LA COMPUTACIÓN */}
      {tabActiva === "areas" && (
        <section className="admm-panel">
          <div className="admm-panel-header">
            <div>
              <h2>Tarjetas publicadas en la galería de Home ICC · UNICAH</h2>
            </div>

            <button
              type="button"
              className="admm-btn-secondary"
              onClick={() => (reordenando ? terminarReordenar() : setReordenando(true))}
              disabled={ocupado}
            >
              {reordenando ? "Listo" : "Reordenar tarjetas"}
            </button>
          </div>

          <div className="admm-area-grid">
            {areasFiltradas.map((area, index) => (
              <article
                key={area.id}
                className={`admm-area-card ${
                  area.tamano === "Principal (Col 2x)"
                    ? "admm-area-card-principal"
                    : ""
                }`}
              >
                <div className="admm-area-image">
                  {esUrlImagen(area.fotografia) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={area.fotografia}
                      alt={area.textoAlternativo || area.nombre}
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="admm-area-card-meta">
                  <span>{area.tamano}</span>

                  <span
                    className={`admm-status ${
                      area.estado === "Publicado"
                        ? "admm-status-published"
                        : "admm-status-draft"
                    }`}
                  >
                    ● {area.estado}
                  </span>
                </div>

                <h3>{area.nombre}</h3>
                <p className="admm-area-photo">
                  Foto:{" "}
                  {esUrlImagen(area.fotografia)
                    ? area.textoAlternativo || "Fotografía cargada"
                    : area.fotografia || "Sin fotografía"}
                </p>

                {reordenando ? (
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admm-btn-secondary admm-btn-full"
                      disabled={index === 0}
                      onClick={() => moverArea(index, -1)}
                    >
                      ← Subir
                    </button>
                    <button
                      type="button"
                      className="admm-btn-secondary admm-btn-full"
                      disabled={index === areasFiltradas.length - 1}
                      onClick={() => moverArea(index, 1)}
                    >
                      Bajar →
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="admm-btn-secondary admm-btn-full"
                    onClick={() => abrirEditarArea(area)}
                  >
                    Editar área y foto
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* PANEL 2: VINCULACIÓN EMPRESARIAL (visible debajo en Áreas y también en su pestaña) */}
      {(tabActiva === "areas" || tabActiva === "aliados") && (
        <section className="admm-panel">
          <div className="admm-panel-header">
            <div>
              <h2>Logos aliados en Home y solicitudes recibidas</h2>
            </div>

            <button
              type="button"
              className="admm-btn-primary"
              onClick={() => abrirModalAliado()}
              disabled={aliados.length >= 6}
            >
              + Subir logo aliado
            </button>
          </div>

          <div className="admm-aliados-grid">
            {[1, 2, 3, 4, 5, 6].map((posicion) => {
              const aliado = aliados.find(
                (item) => item.posicion === posicion
              );

              return (
                <div
                  key={posicion}
                  className={`admm-aliado-slot ${
                    aliado ? "admm-aliado-ocupado" : ""
                  }`}
                >
                  {aliado ? (
                    <>
                      <strong>{aliado.nombre}</strong>
                      <span className="admm-status-published-text">
                        {aliado.estado}
                      </span>
                      {esCoordinador && (
                        <button
                          type="button"
                          onClick={() => quitarAliado(aliado)}
                          disabled={ocupado}
                        >
                          Quitar
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <span>Slot {posicion} (Vacío)</span>
                      <button
                        type="button"
                        onClick={() => abrirModalAliado(posicion)}
                      >
                        + Asignar logo
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tabActiva === "docentes" && (
        <section className="admm-panel admm-placeholder-panel">
          <h2>Docentes</h2>
          <p>
            El módulo de docentes se encuentra en la sección correspondiente.
          </p>
        </section>
      )}

      {tabActiva === "plan" && (
        <section className="admm-panel admm-placeholder-panel">
          <h2>Plan de Estudios</h2>
          <p>
            El módulo del Plan de Estudios se encuentra en la sección
            correspondiente.
          </p>
        </section>
      )}

      {modalAreaAbierto && (
        <ModalArea
          abierto
          areaEditar={areaEditar}
          guardando={ocupado}
          onCerrar={() => setModalAreaAbierto(false)}
          onGuardar={guardarArea}
        />
      )}

      {modalAliadoAbierto && (
        <ModalAliado
          abierto
          posicionDisponible={posicionDisponible}
          guardando={ocupado}
          onCerrar={() => {
            setModalAliadoAbierto(false);
            setSlotSeleccionado(null);
          }}
          onGuardar={guardarAliado}
        />
      )}

      <AvisoPanel aviso={aviso} onCerrar={cerrarAviso} />
    </main>
  );
}