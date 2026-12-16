"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";

interface OpcionesArrastre {
  aceptar: string;
  tamanoMaximoMb?: number;
  onArchivo: (archivo: File) => void;
}

const NOMBRES_FORMATO: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WEBP",
  "image/avif": "AVIF",
  "image/svg+xml": "SVG",
  "application/pdf": "PDF",
};

const TIPO_POR_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  pdf: "application/pdf",
};

function tiposAceptados(aceptar: string): string[] {
  return aceptar
    .split(",")
    .map((tipo) => tipo.trim().toLowerCase())
    .filter(Boolean);
}

function llevaArchivos(evento: globalThis.DragEvent | DragEvent): boolean {
  return Array.from(evento.dataTransfer?.types ?? []).includes("Files");
}

export function useArrastrarArchivo({
  aceptar,
  tamanoMaximoMb = 10,
  onArchivo,
}: OpcionesArrastre) {
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const contador = useRef(0);

  useEffect(() => {
    const evitarAbrirArchivo = (evento: globalThis.DragEvent) => {
      if (llevaArchivos(evento)) evento.preventDefault();
    };
    window.addEventListener("dragover", evitarAbrirArchivo);
    window.addEventListener("drop", evitarAbrirArchivo);
    return () => {
      window.removeEventListener("dragover", evitarAbrirArchivo);
      window.removeEventListener("drop", evitarAbrirArchivo);
    };
  }, []);

  const elegir = (archivo: File | undefined | null) => {
    if (!archivo) return;
    const tipos = tiposAceptados(aceptar);
    const extension = archivo.name.split(".").pop()?.toLowerCase() ?? "";
    const tipo = archivo.type.toLowerCase() || (TIPO_POR_EXTENSION[extension] ?? "");
    const aceptado = tipos.some((permitido) =>
      permitido.endsWith("/*") ? tipo.startsWith(permitido.slice(0, -1)) : tipo === permitido
    );

    if (!aceptado) {
      const nombres = tipos.map((t) => NOMBRES_FORMATO[t] ?? t);
      const formatos =
        nombres.length > 1
          ? `${nombres.slice(0, -1).join(", ")} o ${nombres[nombres.length - 1]}`
          : nombres.join("");
      setError(`Formato no permitido. Usa ${formatos}.`);
      return;
    }
    if (archivo.size > tamanoMaximoMb * 1024 * 1024) {
      setError(`El archivo supera los ${tamanoMaximoMb} MB.`);
      return;
    }

    setError(null);
    onArchivo(archivo);
  };

  const zonaProps = {
    onDragEnter: (evento: DragEvent<HTMLElement>) => {
      if (!llevaArchivos(evento)) return;
      evento.preventDefault();
      contador.current += 1;
      setArrastrando(true);
    },
    onDragOver: (evento: DragEvent<HTMLElement>) => {
      if (!llevaArchivos(evento)) return;
      evento.preventDefault();
      evento.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (evento: DragEvent<HTMLElement>) => {
      if (!llevaArchivos(evento)) return;
      contador.current = Math.max(0, contador.current - 1);
      if (contador.current === 0) setArrastrando(false);
    },
    onDrop: (evento: DragEvent<HTMLElement>) => {
      if (!llevaArchivos(evento)) return;
      evento.preventDefault();
      contador.current = 0;
      setArrastrando(false);
      elegir(evento.dataTransfer.files?.[0]);
    },
  };

  const inputProps = {
    accept: aceptar,
    onChange: (evento: ChangeEvent<HTMLInputElement>) => {
      elegir(evento.target.files?.[0]);
      evento.target.value = "";
    },
  };

  return { arrastrando, error, zonaProps, inputProps };
}
