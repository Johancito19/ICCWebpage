"use server";

import { redirect } from "next/navigation";
import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
} from "@/lib/auth/dal";
import { sanitizeAdminRedirect } from "@/lib/auth/session";

export interface LoginActionState {
  error?: string;
  fieldErrors?: {
    correo?: string;
    password?: string;
  };
}

function isDemoAuthEnabled(): boolean {
  // Mientras no exista BD, habilitado en desarrollo o si se define ADMIN_DEMO_AUTH=true.
  // Al conectar la base de datos, eliminar este bypass y validar siempre contra BD.
  if (process.env.ADMIN_DEMO_AUTH === "false") return false;
  if (process.env.ADMIN_DEMO_AUTH === "true") return true;
  return process.env.NODE_ENV !== "production";
}

export async function iniciarSesionAdmin(
  _prevState: LoginActionState | undefined,
  formData: FormData
): Promise<LoginActionState> {
  const correoRaw = String(formData.get("correo") ?? "").trim().toLowerCase();
  const mantenerSesion = formData.get("mantenerSesion") === "on";
  const destino = sanitizeAdminRedirect(String(formData.get("next") ?? ""));

  if (!isDemoAuthEnabled()) {
    return {
      error:
        "La autenticación con base de datos aún no está configurada en este entorno.",
    };
  }

  // TODO(BD): Reemplazar este bloque temporal por consulta real de usuario en BD:
  // 1) Validar formato de correo y contraseña (no vacíos)
  // 2) Aplicar rate limiting por IP/cuenta
  // 3) Verificar hash Argon2id / bcrypt en tiempo constante
  // 4) Comprobar usuario activo y asignar su rol real (COORDINADOR | EDITOR)
  const correoSesion =
    correoRaw && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoRaw)
      ? correoRaw
      : "coordinacion@unicah.edu";

  await setAdminSessionCookie(
    {
      sub: "admin-temporal",
      email: correoSesion,
      nombre: "Josué Daniel Mata",
      rol: "COORDINADOR",
    },
    mantenerSesion
  );

  redirect(destino);
}

export async function cerrarSesionAdmin(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}
