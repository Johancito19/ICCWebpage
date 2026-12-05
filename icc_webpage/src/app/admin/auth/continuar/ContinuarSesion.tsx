"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useEffect } from "react";
import type { Database } from "@/lib/supabase/database.types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

const ENLACE_INVALIDO = "/admin/login?motivo=enlace";

/**
 * Lee la sesión que Supabase manda después de "#" (#access_token=…&refresh_token=…),
 * la guarda en cookies y continúa a la página indicada en ?next=.
 */
export default function ContinuarSesion() {
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const next = new URLSearchParams(window.location.search).get("next");
    const destino = next === "/admin/activar" ? "/admin/activar" : "/admin";

    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    if (hash.has("error") || !accessToken || !refreshToken) {
      window.location.replace(ENLACE_INVALIDO);
      return;
    }

    // Cliente propio: sin detección automática para no procesar el enlace dos veces.
    const supabase = createBrowserClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      isSingleton: false,
      auth: { detectSessionInUrl: false },
    });

    supabase.auth
      .setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => window.location.replace(error ? ENLACE_INVALIDO : destino))
      .catch(() => window.location.replace(ENLACE_INVALIDO));
  }, []);

  return <p className="adm-login-subtitle">Un momento, estamos validando tu enlace.</p>;
}
