/**
 * Configuración de Supabase leída de las variables de entorno.
 * Ver .env.example y supabase/README.md.
 *
 * Mientras estas variables no existan, el sitio sigue funcionando con los
 * datos estáticos de src/data y el login de demostración (solo en desarrollo).
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Supabase ahora llama "publishable key" a la antigua "anon key". Se aceptan ambas.
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

/** Bucket público de Storage para imágenes y PDF (ver supabase/schema.sql). */
export const STORAGE_BUCKET = "portal";

export function supabaseConfigurado(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_PUBLISHABLE_KEY.length > 0;
}
