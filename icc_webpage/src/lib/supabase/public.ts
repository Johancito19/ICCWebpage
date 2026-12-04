import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./config";

/**
 * Cliente anónimo (sin cookies) para leer contenido público.
 * Al no depender de cookies, las páginas públicas pueden seguir siendo
 * estáticas y revalidarse cuando el panel publique cambios.
 */
export function createSupabasePublicClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
