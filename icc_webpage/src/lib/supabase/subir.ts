"use client";

import { createSupabaseBrowserClient } from "./client";
import { STORAGE_BUCKET, supabaseConfigurado } from "./config";
import { rutaArchivoStorage } from "./storage";

// SVG queda excluido deliberadamente para prevenir XSS almacenado en Storage público.
const IMAGENES_PERMITIDAS = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const DOCUMENTOS_PERMITIDOS = new Set(["application/pdf"]);

const EXTENSIONES_POR_MIME: Record<string, ReadonlySet<string>> = {
  "image/jpeg": new Set(["jpg", "jpeg"]),
  "image/png": new Set(["png"]),
  "image/webp": new Set(["webp"]),
  "image/avif": new Set(["avif"]),
  "application/pdf": new Set(["pdf"]),
};

const TAMANO_MAXIMO = 10 * 1024 * 1024;

export type CarpetaPortal =
  | "hero"
  | "noticias"
  | "areas"
  | "aliados"
  | "docentes"
  | "junta"
  | "documentos";

/** Verifica la firma binaria (magic bytes) real del archivo para evitar suplantación de MIME. */
async function verificarFirmaArchivo(archivo: File): Promise<boolean> {
  try {
    const buffer = await archivo.slice(0, 16).arrayBuffer();
    const b = new Uint8Array(buffer);
    if (b.length < 4) return false;

    switch (archivo.type) {
      case "image/jpeg":
        return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
      case "image/png":
        return (
          b.length >= 8 &&
          b[0] === 0x89 &&
          b[1] === 0x50 &&
          b[2] === 0x4e &&
          b[3] === 0x47 &&
          b[4] === 0x0d &&
          b[5] === 0x0a &&
          b[6] === 0x1a &&
          b[7] === 0x0a
        );
      case "image/webp": {
        if (b.length < 12) return false;
        const riff = String.fromCharCode(b[0], b[1], b[2], b[3]);
        const webp = String.fromCharCode(b[8], b[9], b[10], b[11]);
        return riff === "RIFF" && webp === "WEBP";
      }
      case "image/avif": {
        if (b.length < 12) return false;
        const box = String.fromCharCode(b[4], b[5], b[6], b[7]);
        const brand = String.fromCharCode(b[8], b[9], b[10], b[11]);
        return box === "ftyp" && (brand === "avif" || brand === "avis" || brand === "mif1");
      }
      case "application/pdf":
        return (
          b.length >= 5 &&
          b[0] === 0x25 && // %
          b[1] === 0x50 && // P
          b[2] === 0x44 && // D
          b[3] === 0x46 && // F
          b[4] === 0x2d // -
        );
      default:
        return false;
    }
  } catch {
    return false;
  }
}

export async function subirArchivoPortal(
  archivo: File,
  carpeta: CarpetaPortal
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!supabaseConfigurado()) {
    return { ok: false, error: "Supabase no está configurado; no se pueden subir archivos." };
  }

  const esDocumento = carpeta === "documentos";
  const permitidos = esDocumento ? DOCUMENTOS_PERMITIDOS : IMAGENES_PERMITIDAS;

  if (!permitidos.has(archivo.type)) {
    return {
      ok: false,
      error: esDocumento
        ? "Solo se permiten archivos PDF en esta sección."
        : "Formato no permitido. Usa únicamente imágenes JPG, PNG, WEBP o AVIF.",
    };
  }

  const ext = archivo.name.split(".").pop()?.toLowerCase() ?? "";
  if (!EXTENSIONES_POR_MIME[archivo.type]?.has(ext)) {
    return {
      ok: false,
      error: "La extensión del archivo no coincide con su formato.",
    };
  }

  if (archivo.size <= 0) {
    return { ok: false, error: "El archivo está vacío." };
  }
  if (archivo.size > TAMANO_MAXIMO) {
    return { ok: false, error: "El archivo supera el límite de 10 MB." };
  }

  const firmaValida = await verificarFirmaArchivo(archivo);
  if (!firmaValida) {
    return {
      ok: false,
      error: "El archivo está dañado o su contenido no coincide con el formato declarado.",
    };
  }

  const supabase = createSupabaseBrowserClient();
  const ruta = rutaArchivoStorage(carpeta, archivo.name);
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(ruta, archivo, { cacheControl: "31536000", upsert: false, contentType: archivo.type });

  if (error) {
    return { ok: false, error: "No se pudo subir el archivo. Verifica tu sesión e intenta de nuevo." };
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(ruta);
  return { ok: true, url: data.publicUrl };
}
