"use server";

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

  await setDemoSessionCookie(
    {
      sub: "admin-temporal",
      email: CORREO_VALIDO.test(correo) ? correo : "coordinacion@unicah.edu",
      nombre: "Josué Daniel Mata",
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
