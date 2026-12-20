"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearDemoSessionCookie, setDemoSessionCookie } from "@/lib/auth/dal";
import { sanitizeAdminRedirect } from "@/lib/auth/session";
import {
  formatearEspera,
  obtenerIpCliente,
  registrarIntentoFallido,
  reiniciarLimiteTasa,
  verificarLimiteTasa,
} from "@/lib/seguridad/rate-limit";
import { validarCorreo } from "@/lib/seguridad/validacion";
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

const VENTANA_LOGIN_MS = 15 * 60 * 1000;
const MAX_FALLOS_CUENTA = 5;
const MAX_INTENTOS_IP = 20;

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

  const ip = await obtenerIpCliente();
  const claveIp = `login:ip:${ip}`;
  const claveCuenta = `login:acct:${ip}:${correo || "vacio"}`;

  const limiteIp = verificarLimiteTasa(claveIp, MAX_INTENTOS_IP, VENTANA_LOGIN_MS, true);
  if (!limiteIp.permitido) {
    return {
      error: `Demasiados intentos desde esta conexión. Espera ${formatearEspera(
        limiteIp.reintentarEnSegundos
      )} e intenta nuevamente.`,
    };
  }

  const limiteCuenta = verificarLimiteTasa(
    claveCuenta,
    MAX_FALLOS_CUENTA,
    VENTANA_LOGIN_MS,
    false
  );
  if (!limiteCuenta.permitido) {
    return {
      error: `Demasiados intentos fallidos. Espera ${formatearEspera(
        limiteCuenta.reintentarEnSegundos
      )} antes de volver a intentar.`,
    };
  }

  if (password.length > 128) {
    registrarIntentoFallido(claveCuenta, VENTANA_LOGIN_MS);
    return {
      error: "Usuario o contraseña incorrectos. Verifica tus datos e intenta nuevamente.",
    };
  }

  if (supabaseConfigurado()) {
    const fieldErrors: LoginActionState["fieldErrors"] = {};
    if (!validarCorreo(correo)) {
      fieldErrors.correo = "Ingresa un correo institucional válido.";
    }
    if (!password) {
      fieldErrors.password = "Ingresa tu contraseña.";
    }
    if (fieldErrors.correo || fieldErrors.password) {
      return { fieldErrors };
    }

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
      registrarIntentoFallido(claveCuenta, VENTANA_LOGIN_MS);
      return {
        error:
          "Usuario o contraseña incorrectos. Verifica tus datos e intenta nuevamente.",
      };
    }

    const { data: perfil } = await supabase.rpc("registrar_acceso");

    if (!perfil || perfil.estado !== "activo") {
      await supabase.auth.signOut();
      registrarIntentoFallido(claveCuenta, VENTANA_LOGIN_MS);
      return {
        error:
          perfil?.estado === "suspendido"
            ? "Tu acceso al panel está suspendido. Contacta a la coordinación de ICC."
            : "Tu cuenta no tiene acceso al panel administrativo.",
      };
    }

    reiniciarLimiteTasa(claveCuenta);
    redirect(destino);
  }

  if (!isDemoAuthEnabled()) {
    return {
      error:
        "La autenticación aún no está configurada en este entorno (faltan las variables de Supabase).",
    };
  }

  if (!esUsuarioPruebas(correo, password)) {
    registrarIntentoFallido(claveCuenta, VENTANA_LOGIN_MS);
    return {
      error:
        process.env.NODE_ENV !== "production"
          ? `Credenciales incorrectas. En modo de pruebas el usuario es ${USUARIO_PRUEBAS.correo}.`
          : "Usuario o contraseña incorrectos. Verifica tus datos e intenta nuevamente.",
    };
  }

  reiniciarLimiteTasa(claveCuenta);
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
