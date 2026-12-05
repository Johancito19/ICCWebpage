import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./config";
import { ajustarOpcionesCookie, COOKIE_SESION_TEMPORAL } from "./cookies";

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Usa la sesión del usuario (cookies), así que respeta las políticas RLS.
 */
export async function createSupabaseServerClient(opciones?: {
  /** Forzar sesión temporal (sin maxAge). Por defecto se lee de la cookie. */
  sesionTemporal?: boolean;
}) {
  const cookieStore = await cookies();
  const sesionTemporal =
    opciones?.sesionTemporal ??
    cookieStore.get(COOKIE_SESION_TEMPORAL)?.value === "1";

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(
              name,
              value,
              ajustarOpcionesCookie(value, options, sesionTemporal)
            )
          );
        } catch {
          // Llamado desde un Server Component: no se pueden escribir cookies.
          // No pasa nada, el proxy (src/proxy.ts) ya refresca la sesión.
        }
      },
    },
  });
}
