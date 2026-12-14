import { STORAGE_BUCKET, SUPABASE_URL } from "./config";

export function urlPublicaStorage(ruta: string): string {
  const limpia = ruta.replace(/^\/+/, "");
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${limpia}`;
}

export function rutaArchivoStorage(carpeta: string, nombreArchivo: string): string {
  const limpio = nombreArchivo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${carpeta}/${Date.now()}-${limpio}`;
}
