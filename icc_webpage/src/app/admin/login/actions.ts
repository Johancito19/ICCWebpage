"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearDemoSessionCookie, setDemoSessionCookie } from "@/lib/auth/dal";
import { sanitizeAdminRedirect } from "@/lib/auth/session";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { COOKIE_SESION_TEMPORAL } from "@/lib/supabase/cookies";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginActionState {
  error?: string;
  fieldErrors?: {
    correo?: string;
    password?: string;
  };
}

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Usuario de pruebas del modo demo (sin Supabase): solo esta cuenta entra.
 * En modo demo no se guarda nada; los cambios del panel se pierden al recargar.
 * La contraseña se compara por su hash SHA-256 para no dejarla escrita en el código.
 */
const USUARIO_PRUEBAS = {
  correo: "admin@unicah.edu",
  hashClave: "1947c38222f13b109a2c6513dbece9267aa1bce06558f2fdd016b56c58acef04",
  nombre: "Usuario de Pruebas",
} as const;

function esUsuarioPruebas(correo: string, password: string): boolean {
  const hash = createHash("sha256").update(password).digest();
  const esperado = Buffer.from(USUARIO_PRUEBAS.hashClave, "hex");
  return correo === USUARIO_PRUEBAS.correo && timingSafeEqual(hash, esperado);
}

function isDemoAuthEnabled(): boolean {
  // Solo se usa cuando Supabase NO está configurado.
  if (process.env.ADMIN_DEMO_AUTH === "false") return false;
  if (process.env.ADMIN_DEMO_AUTH === "true") return true;
  return process.env.NODE_ENV !== "production";
}

export async function iniciarSesionAdmin(
  _prevState: LoginActionState | undefined,
  formData: FormData
): Promise<LoginActionState> {
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const mantenerSesion = formData.get("mantenerSesion") === "on";
  const destino = sanitizeAdminRedirect(String(formData.get("next") ?? ""));

  if (supabaseConfigurado()) {
    const fieldErrors: LoginActionState["fieldErrors"] = {};
    if (!CORREO_VALIDO.test(correo)) {
      fieldErrors.correo = "Ingresa un correo institucional válido.";
    }
    if (!password) {
      fieldErrors.password = "Ingresa tu contraseña.";
    }
    if (fieldErrors.correo || fieldErrors.password) {
      return { fieldErrors };
    }

    // Guardar la preferencia antes de iniciar sesión para que las cookies
    // de Supabase se escriban con la duración correcta.
    const cookieStore = await cookies();
    if (mantenerSesion) {
      cookieStore.delete(COOKIE_SESION_TEMPORAL);
    } else {
      cookieStore.set(COOKIE_SESION_TEMPORAL, "1", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }

    const supabase = await createSupabaseServerClient({
      sesionTemporal: !mantenerSesion,
    });
    const { error } = await supabase.auth.signInWithPassword({
      email: correo,
      password,
    });

    if (error) {
      return {
        error:
          "Usuario o contraseña incorrectos. Verifica tus datos e intenta nuevamente.",
      };
    }

    // Registra el acceso y activa al usuario si venía de una invitación.
    const { data: perfil } = await supabase.rpc("registrar_acceso");

    if (!perfil || perfil.estado !== "activo") {
      await supabase.auth.signOut();
      return {
        error:
          perfil?.estado === "suspendido"
            ? "Tu acceso al panel está suspendido. Contacta a la coordinación de ICC."
            : "Tu cuenta no tiene acceso al panel administrativo.",
      };
    }

    redirect(destino);
  }

  // ---------- Modo demo (sin Supabase configurado) ----------
  if (!isDemoAuthEnabled()) {
    return {
      error:
        "La autenticación aún no está configurada en este entorno (faltan las variables de Supabase).",
    };
  }

  if (!esUsuarioPruebas(correo, password)) {
    return {
      error: `Credenciales incorrectas. En modo de pruebas el usuario es ${USUARIO_PRUEBAS.correo}.`,
    };
  }

  await setDemoSessionCookie(
    {
      sub: "admin-pruebas",
      email: USUARIO_PRUEBAS.correo,
      nombre: USUARIO_PRUEBAS.nombre,
      rol: "COORDINADOR",
    },
    mantenerSesion
  );

  redirect(destino);
}

export async function cerrarSesionAdmin(): Promise<void> {
  if (supabaseConfigurado()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_SESION_TEMPORAL);
  } else {
    await clearDemoSessionCookie();
  }
  redirect("/admin/login");
}
