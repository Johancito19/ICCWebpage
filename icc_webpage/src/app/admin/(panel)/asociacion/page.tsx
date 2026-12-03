"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  JUNTA_AEICC_ADMIN,
  MiembroJuntaAdmin,
  TipoEstadoSeccion,
} from "@/data/admin-base";
import ModalMiembroJunta from "@/components/admin/ModalMiembroJunta";

const CLASE_BADGE: Record<TipoEstadoSeccion, string> = {
  publicado: "adm-badge-publicado",
  pendiente: "adm-badge-pendiente",
  neutral: "adm-badge-neutral",
};

function ContenidoAsociacionAdmin() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [busqueda, setBusqueda] = useState("");
  const [junta, setJunta] = useState<MiembroJuntaAdmin[]>(JUNTA_AEICC_ADMIN);
  const [modalMiembroAbierto, setModalMiembroAbierto] = useState(false);
  const [miembroEditar, setMiembroEditar] = useState<MiembroJuntaAdmin | null>(
    null
  );

  useEffect(() => {
    if (searchParams.get("nuevo") === "1") {
      setMiembroEditar(null);
      setModalMiembroAbierto(true);
      router.replace("/admin/asociacion");
    }
  }, [searchParams, router]);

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

  const handleGuardarMiembro = (miembroGuardado: MiembroJuntaAdmin) => {
    setJunta((prev) => {
      const existe = prev.some((m) => m.id === miembroGuardado.id);
      if (existe) {
        return prev.map((m) =>
          m.id === miembroGuardado.id ? miembroGuardado : m
        );
      }
      return [...prev, miembroGuardado];
    });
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
      <section className="tarjeta adm-docentes-card">
        <div className="adm-docentes-header">
          <div>
            <span className="etiqueta-seccion adm-dash-tag">
              REPRESENTACIÓN ESTUDIANTIL · AEICC
            </span>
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
                    {miembro.fotografia}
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
              </div>
            </article>
          ))}
        </div>
      </section>

      <ModalMiembroJunta
        abierto={modalMiembroAbierto}
        miembroEditar={miembroEditar}
        onCerrar={() => setModalMiembroAbierto(false)}
        onGuardar={handleGuardarMiembro}
      />
    </main>
  );
}

export default function AdminAsociacionPage() {
  return (
    <Suspense fallback={null}>
      <ContenidoAsociacionAdmin />
    </Suspense>
  );
}
