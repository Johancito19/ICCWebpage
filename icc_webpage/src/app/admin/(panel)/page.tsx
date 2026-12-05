import Link from "next/link";
import { SECCIONES_HOME_ADMIN, type TipoEstadoSeccion } from "@/data/admin-base";
import { requireAdminSession } from "@/lib/auth/dal";
import { obtenerResumenAdmin } from "@/lib/data/admin";

const CLASE_BADGE_ESTADO: Record<TipoEstadoSeccion, string> = {
  publicado: "adm-badge-publicado",
  pendiente: "adm-badge-pendiente",
  neutral: "adm-badge-neutral",
};

export default async function AdminDashboardPage() {
  const [sesion, resumen] = await Promise.all([requireAdminSession(), obtenerResumenAdmin()]);
  const nombreCorto = sesion.nombre.split(/\s+/).slice(0, 2).join(" ");

  return (
    <main className="adm-dashboard">
      {/* Encabezado de bienvenida */}
      <div className="adm-dash-header">
        <div className="adm-dash-welcome">
          <h2 className="adm-dash-title">Bienvenido, {nombreCorto}.</h2>
        </div>
      </div>

      {/* 3 Tarjetas de métricas superiores */}
      <section className="adm-metrics-grid" aria-label="Indicadores generales">
        {resumen.metricas.map((metrica) => (
          <article key={metrica.id} className="tarjeta adm-metric-card">
            <div className="adm-metric-accent" aria-hidden="true" />
            <span className="adm-metric-value">{metrica.valor}</span>
            <span className="adm-metric-label">{metrica.etiqueta}</span>
            <span className="adm-metric-detail">{metrica.detalle}</span>
          </article>
        ))}
      </section>

      {/* Tarjeta de secciones administrables de Home */}
      <section className="tarjeta adm-sections-card">
        <div className="adm-sections-header">
          <div>
            <h3 className="adm-sections-title">
              Secciones administrables de Home ICC · UNICAH
            </h3>
            <p className="adm-sections-subtitle">
              Cada módulo corresponde directamente a una sección visible en la
              página pública.
            </p>
          </div>

          <Link href="/" className="adm-btn-secondary adm-btn-preview">
            Previsualizar Home
          </Link>
        </div>

        <div className="adm-sections-list">
          {SECCIONES_HOME_ADMIN.map((seccion) => (
            <div key={seccion.id} className="adm-section-row">
              <div className="adm-section-info">
                <span className="adm-section-name">{seccion.titulo}</span>
                <span className="adm-section-desc">{seccion.subtitulo}</span>
              </div>

              <div className="adm-section-actions">
                <span className="adm-section-date">
                  {resumen.actualizaciones[seccion.id] ?? seccion.ultimaActualizacion}
                </span>

                <span
                  className={`badge-estado ${CLASE_BADGE_ESTADO[seccion.estadoTipo]}`}
                >
                  ● {seccion.estadoTexto}
                </span>

                <Link
                  href={seccion.hrefEditar}
                  className="adm-btn-secondary adm-btn-edit"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
