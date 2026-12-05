"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { ResultadoAccion } from "@/lib/acciones/tipos";

export interface Aviso {
  tipo: "exito" | "error";
  mensaje: string;
}

/**
 * Ejecuta Server Actions del panel y muestra un aviso con el resultado.
 *
 *   const { ejecutar, pendiente, aviso, cerrarAviso } = useAccionPanel();
 *   ejecutar(() => guardarNoticia(n), (dato) => setNoticias(...), "Noticia guardada");
 */
export function useAccionPanel() {
  const [pendiente, startTransition] = useTransition();
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const ejecutar = useCallback(
    <T,>(
      accion: () => Promise<ResultadoAccion<T>>,
      alTerminar?: (dato: T) => void,
      mensajeExito = "Cambios guardados y publicados."
    ) =>
      new Promise<boolean>((resolve) => {
        startTransition(async () => {
          try {
            const r = await accion();
            if (r.ok) {
              alTerminar?.(r.dato);
              setAviso({ tipo: "exito", mensaje: mensajeExito });
              resolve(true);
            } else {
              setAviso({ tipo: "error", mensaje: r.error });
              resolve(false);
            }
          } catch {
            setAviso({
              tipo: "error",
              mensaje: "No se pudo conectar con el servidor. Intenta nuevamente.",
            });
            resolve(false);
          }
        });
      }),
    []
  );

  const mostrarError = useCallback((mensaje: string) => {
    setAviso({ tipo: "error", mensaje });
  }, []);

  const cerrarAviso = useCallback(() => setAviso(null), []);

  return { ejecutar, pendiente, aviso, mostrarError, cerrarAviso };
}

/** Aviso flotante en la esquina inferior derecha. Se cierra solo. */
export function AvisoPanel({
  aviso,
  onCerrar,
}: {
  aviso: Aviso | null;
  onCerrar: () => void;
}) {
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!aviso) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(onCerrar, aviso.tipo === "exito" ? 3500 : 7000);
    return () => window.clearTimeout(timer.current);
  }, [aviso, onCerrar]);

  if (!aviso) return null;

  return (
    <div
      className={`adm-aviso adm-aviso-${aviso.tipo}`}
      role={aviso.tipo === "error" ? "alert" : "status"}
    >
      <span>{aviso.mensaje}</span>
      <button type="button" onClick={onCerrar} aria-label="Cerrar aviso">
        ✕
      </button>
    </div>
  );
}
