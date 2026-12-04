"use client";

import { createSupabaseBrowserClient } from "./client";
import { STORAGE_BUCKET, supabaseConfigurado } from "./config";
import { rutaArchivoStorage } from "./storage";

const TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "application/pdf",
];
const TAMANO_MAXIMO = 10 * 1024 * 1024; // 10 MB (igual que el bucket)

export type CarpetaPortal =
  | "hero"
  | "noticias"
  | "areas"
  | "aliados"
  | "docentes"
  | "junta"
  | "documentos";

/**
 * Sube un archivo al bucket "portal" desde el navegador del panel y devuelve
 * su URL pública. Las políticas de Storage solo permiten subir a usuarios
 * activos del panel.
 *
 *   const r = await subirArchivoPortal(archivo, "noticias");
 *   if (r.ok) setNoticia({ ...noticia, fotografia: r.url });
 */
export async function subirArchivoPortal(
  archivo: File,
  carpeta: CarpetaPortal
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!supabaseConfigurado()) {
    return { ok: false, error: "Supabase no está configurado; no se pueden subir archivos." };
  }
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
    return { ok: false, error: "Formato no permitido. Usa JPG, PNG, WEBP, AVIF, SVG o PDF." };
  }
  if (archivo.size > TAMANO_MAXIMO) {
    return { ok: false, error: "El archivo supera los 10 MB." };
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
