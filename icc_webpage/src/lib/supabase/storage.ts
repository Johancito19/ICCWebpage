import { STORAGE_BUCKET, SUPABASE_URL } from "./config";

/** URL pública de un archivo del bucket "portal" a partir de su ruta. */
export function urlPublicaStorage(ruta: string): string {
  const limpia = ruta.replace(/^\/+/, "");
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${limpia}`;
}

/** Ruta única para subir un archivo: "<carpeta>/<timestamp>-<nombre-limpio>". */
export function rutaArchivoStorage(carpeta: string, nombreArchivo: string): string {
  const limpio = nombreArchivo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${carpeta}/${Date.now()}-${limpio}`;
}
