"use client";

import { useEffect } from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Si Supabase no acepta la dirección de regreso de un correo (invitación o
 * recuperación), manda a la persona a la Site URL con los datos después de "#".
 * Este componente los detecta en cualquier página y los lleva al flujo correcto.
 */
export default function RedirigirEnlaceAuth() {
  useEffect(() => {
    const { hash, pathname } = window.location;
    if (!hash || pathname.startsWith(`${BASE_PATH}/admin/auth/`)) return;

    const datos = new URLSearchParams(hash.slice(1));

    if (datos.get("access_token") && datos.get("refresh_token")) {
      const tipo = datos.get("type");
      const siguiente = tipo === "invite" || tipo === "recovery" ? "/admin/activar" : "/admin";
      window.location.replace(
        `${BASE_PATH}/admin/auth/continuar?next=${encodeURIComponent(siguiente)}${hash}`
      );
      return;
    }

    if (datos.has("error_code") || (datos.has("error") && datos.has("error_description"))) {
      window.location.replace(`${BASE_PATH}/admin/login?motivo=enlace`);
    }
  }, []);

  return null;
}
