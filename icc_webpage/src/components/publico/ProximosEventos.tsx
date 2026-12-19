"use client";

import { useRef, useState } from "react";
import type { EventoPublico } from "@/lib/data/publico";
import { esEnlace, fechaLarga, horaLegible } from "@/lib/eventos";

function IconoCalendario() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <rect x="2" y="3.5" width="12" height="10.5" rx="1.5" />
      <path d="M5 2v3m6-3v3M2 7h12m-9 3h.5m2.5 0h.5m2.5 0h.5M5 12h.5M8 12h.5" />
    </svg>
  );
}

export default function ProximosEventos({ eventos }: { eventos: EventoPublico[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [seleccionado, setSeleccionado] = useState<EventoPublico | null>(null);

  const abrir = (evento: EventoPublico) => {
    setSeleccionado(evento);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const cerrar = () => dialogRef.current?.close();

  return (
    <>
      <ul className="pub-event-list">
        {eventos.length === 0 && (
          <li className="pub-event">
            <h4 className="pub-event-title">Pronto anunciaremos nuevos eventos.</h4>
          </li>
        )}
        {eventos.map((evento) => (
          <li className="pub-event pub-event--interactivo" key={evento.id}>
            <p className="pub-event-date">
              <IconoCalendario />
              <time dateTime={evento.fechaIso}>{evento.fecha}</time>
              {evento.hora && <span className="pub-event-hour">· {horaLegible(evento.hora)}</span>}
            </p>
            <h4 className="pub-event-title">
              <button
                type="button"
                className="pub-event-trigger"
                aria-haspopup="dialog"
                onClick={() => abrir(evento)}
              >
                {evento.titulo}
              </button>
            </h4>
            <p className="pub-event-meta">
              <span className="pub-event-chip">{evento.modalidad}</span>
              <span>{evento.tipo}</span>
            </p>
            <span className="pub-event-more" aria-hidden="true">
              Ver detalles
            </span>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="pub-evento-dialog"
        aria-labelledby="pub-evento-dialog-titulo"
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrar();
        }}
      >
        {seleccionado && (
          <div className="pub-evento-dialog-body">
            <div className="pub-evento-dialog-head">
              <div>
                <p className="pub-evento-dialog-kicker">
                  {seleccionado.tipo}
                  <span className="pub-event-chip">{seleccionado.modalidad}</span>
                </p>
                <h3 className="pub-evento-dialog-title" id="pub-evento-dialog-titulo">
                  {seleccionado.titulo}
                </h3>
              </div>
              <button
                type="button"
                className="pub-evento-dialog-close"
                aria-label="Cerrar detalles del evento"
                onClick={cerrar}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 5l14 14M19 5 5 19" />
                </svg>
              </button>
            </div>

            <dl className="pub-evento-dialog-datos">
              <div>
                <dt>Fecha</dt>
                <dd>{fechaLarga(seleccionado.fechaIso)}</dd>
              </div>
              {seleccionado.hora && (
                <div>
                  <dt>Hora</dt>
                  <dd>{horaLegible(seleccionado.hora)}</dd>
                </div>
              )}
              <div>
                <dt>Modalidad</dt>
                <dd>{seleccionado.modalidad}</dd>
              </div>
              {seleccionado.lugar && (
                <div>
                  <dt>{esEnlace(seleccionado.lugar) ? "Enlace" : "Lugar"}</dt>
                  <dd>
                    {esEnlace(seleccionado.lugar) ? (
                      <a href={seleccionado.lugar} target="_blank" rel="noopener noreferrer">
                        Unirse en línea
                      </a>
                    ) : (
                      seleccionado.lugar
                    )}
                  </dd>
                </div>
              )}
            </dl>

            {seleccionado.descripcion && (
              <p className="pub-evento-dialog-desc">{seleccionado.descripcion}</p>
            )}

            <div className="pub-evento-dialog-actions">
              {esEnlace(seleccionado.enlaceInscripcion) && (
                <a
                  className="btn-amarillo"
                  href={seleccionado.enlaceInscripcion}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Inscribirme
                </a>
              )}
              <button type="button" className="btn-outline" onClick={cerrar}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
