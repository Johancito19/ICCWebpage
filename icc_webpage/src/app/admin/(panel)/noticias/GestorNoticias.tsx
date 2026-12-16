"use client";

import { useState, useEffect } from "react";
import type { NoticiaAdmin, EventoAdmin } from "@/data/admin-modulos";
import ModalNoticia from "@/components/admin-modulos/ModalNoticia";
import ModalEvento from "@/components/admin-modulos/ModalEvento";
import ModalReemplazarFoto from "@/components/admin-modulos/ModalReemplazarFoto";
import { AvisoPanel, useAccionPanel } from "@/components/admin/AvisoPanel";
import {
  eliminarEvento as eliminarEventoAccion,
  eliminarNoticia as eliminarNoticiaAccion,
  guardarEvento as guardarEventoAccion,
  guardarNoticia as guardarNoticiaAccion,
} from "@/lib/acciones/contenido";
import { subirArchivoPortal } from "@/lib/supabase/subir";
import { esUrlImagen } from "@/lib/imagenes";
import { fechaAIso } from "@/lib/data/mapeos";
import { momentoEliminacionEvento } from "@/lib/eventos";
import "@/styles/admin-modulos.css";

type FiltroNoticias = "todas" | "destacadas" | "eventos";

interface GestorNoticiasProps {
  noticiasIniciales: NoticiaAdmin[];
  eventosIniciales: EventoAdmin[];
  esCoordinador: boolean;
  supabaseActivo: boolean;
  hoy: string;
}

const NOTICIAS_EN_HOME = 3;
const EVENTOS_EN_HOME = 3;

function fechaCorta(fecha: Date): string {
  return new Intl.DateTimeFormat("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Tegucigalpa",
  }).format(fecha);
}

function claveEvento(evento: EventoAdmin): string {
  return `${fechaAIso(evento.fecha)} ${evento.hora || "99:99"}`;
}

function reemplazarOAgregar<T extends { id: string }>(
  lista: T[],
  elemento: T,
  idAnterior: string,
  alInicio: boolean
): T[] {
  const existe = lista.some((x) => x.id === idAnterior);
  if (existe) return lista.map((x) => (x.id === idAnterior ? elemento : x));
  return alInicio ? [elemento, ...lista] : [...lista, elemento];
}

export default function GestorNoticias({
  noticiasIniciales,
  eventosIniciales,
  esCoordinador,
  supabaseActivo,
  hoy,
}: GestorNoticiasProps) {
  const [noticias, setNoticias] = useState<NoticiaAdmin[]>(noticiasIniciales);
  const [eventos, setEventos] = useState<EventoAdmin[]>(eventosIniciales);
  const [subiendo, setSubiendo] = useState(false);
  const { ejecutar, pendiente, aviso, mostrarError, cerrarAviso } = useAccionPanel();
  const ocupado = pendiente || subiendo;

  const prepararFoto = async (archivo: File): Promise<string | null> => {
    if (!supabaseActivo) return URL.createObjectURL(archivo);
    setSubiendo(true);
    const subida = await subirArchivoPortal(archivo, "noticias");
    setSubiendo(false);
    if (!subida.ok) {
      mostrarError(subida.error);
      return null;
    }
    return subida.url;
  };
  const [filtro, setFiltro] = useState<FiltroNoticias>("todas");
  const [busqueda, setBusqueda] = useState("");

  const [modalNoticiaAbierto, setModalNoticiaAbierto] = useState(false);
  const [modalEventoAbierto, setModalEventoAbierto] = useState(false);
  const [modalFotoAbierto, setModalFotoAbierto] = useState(false);

  const [noticiaEditar, setNoticiaEditar] = useState<NoticiaAdmin | null>(null);
  const [eventoEditar, setEventoEditar] = useState<EventoAdmin | null>(null);
  const [noticiaFoto, setNoticiaFoto] = useState<NoticiaAdmin | null>(null);

  useEffect(() => {
    const handleTopbarClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(".adm-topbar-btn-primary")) {
        e.preventDefault();
        setNoticiaEditar(null);
        setModalNoticiaAbierto(true);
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

  const abrirEditarNoticia = (noticia: NoticiaAdmin) => {
    setNoticiaEditar(noticia);
    setModalNoticiaAbierto(true);
  };

  const guardarNoticia = async (
    noticiaGuardada: NoticiaAdmin,
    archivoFoto: File | null
  ): Promise<boolean> => {
    let noticia = noticiaGuardada;
    if (archivoFoto) {
      const foto = await prepararFoto(archivoFoto);
      if (!foto) return false;
      noticia = { ...noticia, fotografia: foto };
    }

    return ejecutar(
      () => guardarNoticiaAccion(noticia),
      (guardada) =>
        setNoticias((prev) =>
          reemplazarOAgregar(
            guardada.destacada
              ? prev.map((n) => (n.id === noticia.id ? n : { ...n, destacada: false }))
              : prev,
            guardada,
            noticia.id,
            true
          )
        ),
      noticia.estado === "publicado" ? "Noticia publicada." : "Borrador guardado."
    );
  };

  const eliminarNoticia = (noticia: NoticiaAdmin) => {
    if (!window.confirm(`¿Eliminar la noticia "${noticia.titulo}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    ejecutar(
      () => eliminarNoticiaAccion(noticia.id),
      () => setNoticias((prev) => prev.filter((n) => n.id !== noticia.id)),
      "Noticia eliminada."
    );
  };

  const abrirReemplazarFoto = (noticia: NoticiaAdmin) => {
    setNoticiaFoto(noticia);
    setModalFotoAbierto(true);
  };

  const guardarFoto = async (archivo: File): Promise<boolean> => {
    if (!noticiaFoto) return false;
    const foto = await prepararFoto(archivo);
    if (!foto) return false;
    const conFoto = { ...noticiaFoto, fotografia: foto };

    return ejecutar(
      () => guardarNoticiaAccion(conFoto),
      (guardada) =>
        setNoticias((prev) => reemplazarOAgregar(prev, guardada, conFoto.id, true)),
      "Fotografía actualizada."
    );
  };

  const abrirNuevoEvento = () => {
    setEventoEditar(null);
    setModalEventoAbierto(true);
  };

  const abrirEditarEvento = (evento: EventoAdmin) => {
    setEventoEditar(evento);
    setModalEventoAbierto(true);
  };

  const guardarEvento = (eventoGuardado: EventoAdmin): Promise<boolean> =>
    ejecutar(
      () => guardarEventoAccion(eventoGuardado),
      (guardado) =>
        setEventos((prev) => reemplazarOAgregar(prev, guardado, eventoGuardado.id, false)),
      eventoGuardado.estado === "publicado" ? "Evento publicado." : "Borrador guardado."
    );

  const eliminarEvento = (evento: EventoAdmin) => {
    if (!window.confirm(`¿Eliminar el evento "${evento.nombre}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    ejecutar(
      () => eliminarEventoAccion(evento.id),
      () => setEventos((prev) => prev.filter((e) => e.id !== evento.id)),
      "Evento eliminado."
    );
  };

  const termino = busqueda.toLowerCase();

  const idsNoticiasEnHome = new Set(
    noticias
      .filter((n) => n.estado === "publicado")
      .sort(
        (a, b) =>
          Number(b.destacada) - Number(a.destacada) ||
          fechaAIso(b.fechaPublicacion).localeCompare(fechaAIso(a.fechaPublicacion))
      )
      .slice(0, NOTICIAS_EN_HOME)
      .map((n) => n.id)
  );

  const eventoFinalizado = (evento: EventoAdmin) => fechaAIso(evento.fecha) < hoy;

  const eventosEnHome = eventos
    .filter((e) => e.estado === "publicado" && !eventoFinalizado(e))
    .sort((a, b) => claveEvento(a).localeCompare(claveEvento(b)))
    .slice(0, EVENTOS_EN_HOME);
  const idsEventosEnHome = new Set(eventosEnHome.map((e) => e.id));

  const avisoEliminacion = (evento: EventoAdmin): string | null => {
    if (evento.estado !== "publicado" || !eventoFinalizado(evento)) return null;
    const limite = momentoEliminacionEvento(fechaAIso(evento.fecha), evento.hora);
    return limite ? `Se elimina el ${fechaCorta(limite)}` : null;
  };

  const noticiasFiltradas = noticias.filter((noticia) => {
    const coincideBusqueda =
      noticia.titulo.toLowerCase().includes(termino) ||
      noticia.resumen.toLowerCase().includes(termino) ||
      noticia.categoria.toLowerCase().includes(termino);

    if (!coincideBusqueda) return false;
    if (filtro === "destacadas") return noticia.destacada;
    if (filtro === "eventos") return false;
    return true;
  });

  const eventosFiltrados =
    filtro === "eventos"
      ? eventos
          .filter(
            (evento) =>
              evento.nombre.toLowerCase().includes(termino) ||
              evento.tipo.toLowerCase().includes(termino) ||
              evento.modalidad.toLowerCase().includes(termino) ||
              evento.lugar.toLowerCase().includes(termino)
          )
          .sort(
            (a, b) =>
              Number(eventoFinalizado(a)) - Number(eventoFinalizado(b)) ||
              claveEvento(a).localeCompare(claveEvento(b))
          )
      : [];

  const publicacionesVisibles = filtro !== "eventos" ? noticiasFiltradas : [];

  return (
    <>
      <main className="am-noticias-page">
        <div className="am-toolbar">
          <div className="am-tabs">
            <button
              type="button"
              className={`am-tab ${filtro === "todas" ? "am-tab-active" : ""}`}
              onClick={() => setFiltro("todas")}
            >
              Todas las noticias
              <span>{noticias.length}</span>
            </button>

            <button
              type="button"
              className={`am-tab ${
                filtro === "destacadas" ? "am-tab-active" : ""
              }`}
              onClick={() => setFiltro("destacadas")}
            >
              Noticia destacada
            </button>

            <button
              type="button"
              className={`am-tab ${
                filtro === "eventos" ? "am-tab-active" : ""
              }`}
              onClick={() => setFiltro("eventos")}
            >
              Próximos eventos
              <span>{eventos.length}</span>
            </button>
          </div>

          <button
            type="button"
            className="am-btn-secondary"
            onClick={abrirNuevoEvento}
          >
            + Agendar evento
          </button>
        </div>

        <div className="am-content-grid">
          <section className="am-panel am-publicaciones-panel">
            <div className="am-panel-header">
              <div>
                <h2>
                  {filtro === "eventos"
                    ? "Eventos programados"
                    : filtro === "destacadas"
                    ? "Noticias destacadas en Home"
                    : "Publicaciones visibles en Home ICC"}
                </h2>
                <p className="am-panel-hint">
                  {filtro === "eventos"
                    ? "Puedes agendar todos los eventos que necesites. Home muestra automáticamente los 3 más próximos."
                    : "Puedes publicar todas las noticias que necesites. Home muestra la destacada y las más recientes (3 en total)."}
                </p>
              </div>

              <span className="am-order-label">Orden: Destacada primero</span>
            </div>

            {publicacionesVisibles.length > 0 && (
              <div className="am-publicaciones-list">
                {publicacionesVisibles.map((noticia) => (
                  <article key={noticia.id} className="am-publicacion-row">
                    <div className="am-publicacion-thumb">
                      {esUrlImagen(noticia.fotografia) ? (
                        <img
                          src={noticia.fotografia}
                          alt={noticia.textoAlternativo || noticia.titulo}
                          loading="lazy"
                        />
                      ) : (
                        <span>{noticia.fotografia ? "IMG" : "ICC"}</span>
                      )}
                    </div>

                    <div className="am-publicacion-info">
                      <h3>{noticia.titulo}</h3>
                      <p>{noticia.resumen}</p>
                      <span className="am-publicacion-categoria">
                        {noticia.categoria}
                      </span>
                    </div>

                    <div className="am-publicacion-meta">
                      <span className="am-date">
                        {noticia.fechaPublicacion}
                      </span>

                      <span
                        className={`am-status ${
                          noticia.estado === "publicado"
                            ? "am-status-published"
                            : "am-status-draft"
                        }`}
                      >
                        ●{" "}
                        {noticia.destacada && noticia.estado === "publicado"
                          ? "Destacada"
                          : noticia.estado === "publicado"
                          ? "Publicado"
                          : "Borrador"}
                      </span>

                      {idsNoticiasEnHome.has(noticia.id) && (
                        <span className="am-status am-status-home">En Home</span>
                      )}
                    </div>

                    <div className="am-publicacion-actions">
                      <button
                        type="button"
                        className="am-btn-secondary am-btn-small"
                        onClick={() => abrirEditarNoticia(noticia)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="am-btn-text"
                        onClick={() => abrirReemplazarFoto(noticia)}
                      >
                        Foto
                      </button>

                      {esCoordinador && (
                        <button
                          type="button"
                          className="am-btn-text"
                          onClick={() => eliminarNoticia(noticia)}
                          disabled={ocupado}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {eventosFiltrados.length > 0 && (
              <div className="am-publicaciones-list">
                {eventosFiltrados.map((evento) => (
                  <article
                    key={evento.id}
                    className="am-publicacion-row am-evento-row"
                  >
                    <div className="am-evento-date-box">
                      <span>{evento.fecha}</span>
                      <strong>{evento.hora}</strong>
                    </div>

                    <div className="am-publicacion-info">
                      <h3>{evento.nombre}</h3>
                      <p>
                        {evento.tipo} · {evento.lugar}
                      </p>
                      <span className="am-modalidad-chip">{evento.modalidad}</span>
                    </div>

                    <div className="am-publicacion-meta">
                      {eventoFinalizado(evento) ? (
                        <span className="am-status am-status-ended">● Finalizado</span>
                      ) : (
                        <span
                          className={`am-status ${
                            evento.estado === "publicado"
                              ? "am-status-published"
                              : "am-status-draft"
                          }`}
                        >
                          ●{" "}
                          {evento.estado === "publicado"
                            ? "Publicado"
                            : "Borrador"}
                        </span>
                      )}

                      {idsEventosEnHome.has(evento.id) && (
                        <span className="am-status am-status-home">En Home</span>
                      )}

                      {avisoEliminacion(evento) && (
                        <span className="am-date">{avisoEliminacion(evento)}</span>
                      )}
                    </div>

                    <div className="am-publicacion-actions">
                      <button
                        type="button"
                        className="am-btn-secondary am-btn-small"
                        onClick={() => abrirEditarEvento(evento)}
                      >
                        Editar
                      </button>

                      {esCoordinador && (
                        <button
                          type="button"
                          className="am-btn-text"
                          onClick={() => eliminarEvento(evento)}
                          disabled={ocupado}
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {publicacionesVisibles.length === 0 &&
              eventosFiltrados.length === 0 && (
                <div className="am-empty-state">
                  <h3>No hay contenido disponible</h3>
                  <p>Agrega una noticia o evento para comenzar.</p>
                </div>
              )}
          </section>

          <aside className="am-panel am-agenda-panel">
            <div className="am-panel-header">
              <div>
                <h2>Próximos eventos en Home</h2>
              </div>
            </div>

            <p className="am-agenda-description">
              Home muestra automáticamente los 3 eventos publicados más
              próximos. Cuando un evento pasa, sale de Home, entra el siguiente
              y se elimina del panel 72 horas después.
            </p>

            <div className="am-agenda-list">
              {eventosEnHome.length === 0 && (
                <p className="am-agenda-empty">
                  No hay eventos próximos publicados. Home mostrará
                  &laquo;Pronto anunciaremos nuevos eventos&raquo;.
                </p>
              )}
              {eventosEnHome.map((evento) => (
                <article key={evento.id} className="am-agenda-card">
                  <div className="am-agenda-card-top">
                    <span>
                      {evento.fecha}
                      {evento.hora ? ` · ${evento.hora}` : ""}
                    </span>

                    <span className="am-status am-status-published">● Visible</span>
                  </div>

                  <h3>{evento.nombre}</h3>
                  <p>
                    {evento.tipo} · {evento.lugar}
                  </p>
                  <span className="am-modalidad-chip">{evento.modalidad}</span>

                  <button
                    type="button"
                    className="am-agenda-edit"
                    onClick={() => abrirEditarEvento(evento)}
                  >
                    Editar evento
                  </button>
                </article>
              ))}
            </div>

            <button
              type="button"
              className="am-btn-primary am-btn-full"
              onClick={abrirNuevoEvento}
            >
              + Agregar nuevo evento
            </button>
          </aside>
        </div>
      </main>

      {modalNoticiaAbierto && (
        <ModalNoticia
          abierto
          noticiaEditar={noticiaEditar}
          guardando={ocupado}
          onCerrar={() => setModalNoticiaAbierto(false)}
          onGuardar={guardarNoticia}
        />
      )}

      {modalEventoAbierto && (
        <ModalEvento
          abierto
          eventoEditar={eventoEditar}
          guardando={ocupado}
          onCerrar={() => setModalEventoAbierto(false)}
          onGuardar={guardarEvento}
        />
      )}

      {modalFotoAbierto && (
        <ModalReemplazarFoto
          abierto
          nombreNoticia={noticiaFoto?.titulo || ""}
          fotografiaActual={noticiaFoto?.fotografia || ""}
          guardando={ocupado}
          onCerrar={() => setModalFotoAbierto(false)}
          onGuardar={guardarFoto}
        />
      )}

      <AvisoPanel aviso={aviso} onCerrar={cerrarAviso} />
    </>
  );
}