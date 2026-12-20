import { STORAGE_BUCKET, SUPABASE_URL } from "./config";

const CARPETAS_VALIDAS = new Set([
  "hero",
  "noticias",
  "areas",
  "aliados",
  "docentes",
  "junta",
  "documentos",
]);

export function urlPublicaStorage(ruta: string): string {
  const limpia = ruta.replace(/^\/+/, "").replace(/\.\.+/g, "");
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${limpia}`;
}

export function rutaArchivoStorage(carpeta: string, nombreArchivo: string): string {
  const carpetaSegura = CARPETAS_VALIDAS.has(carpeta) ? carpeta : "otros";
  const soloNombre = nombreArchivo.split(/[/\\]/).pop() ?? "archivo";
  const ultimoPunto = soloNombre.lastIndexOf(".");
  const baseCruda = ultimoPunto > 0 ? soloNombre.slice(0, ultimoPunto) : soloNombre;
  const extCruda = ultimoPunto > 0 ? soloNombre.slice(ultimoPunto + 1) : "";

  const base =
    baseCruda
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "archivo";

  const ext = extCruda.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  const sufijo =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 10);

  return `${carpetaSegura}/${Date.now()}-${sufijo}-${base}${ext ? `.${ext}` : ""}`;
}
