"use server";

import { redirect } from "next/navigation";
import {
  formatearEspera,
  obtenerIpCliente,
  verificarLimiteTasa,
} from "@/lib/seguridad/rate-limit";
import { validarContrasenaSegura } from "@/lib/seguridad/validacion";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ActivarState {
  error?: string;
}

const VENTANA_ACTIVAR_MS = 15 * 60 * 1000;

export async function crearContrasena(
  _prev: ActivarState | undefined,
  formData: FormData
): Promise<ActivarState> {
  if (!supabaseConfigurado()) {
    return { error: "La autenticación con Supabase no está configurada." };
  }

  const ip = await obtenerIpCliente();
  const limite = verificarLimiteTasa(`activar:${ip}`, 5, VENTANA_ACTIVAR_MS);
  if (!limite.permitido) {
    return {
      error: `Demasiados intentos. Espera ${formatearEspera(
        limite.reintentarEnSegundos
      )} antes de volver a intentar.`,
    };
  }

  const password = String(formData.get("password") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  const errorClave = validarContrasenaSegura(password);
  if (errorClave) {
    return { error: errorClave };
  }
  if (password !== confirmar) {
    return { error: "Las contraseñas no coinciden." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Tu enlace expiró o no es válido. Solicita uno nuevo a la coordinación." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: "No se pudo guardar la contraseña. Solicita un nuevo enlace." };
  }

  const { data: perfil } = await supabase.rpc("registrar_acceso");
  if (!perfil || perfil.estado !== "activo") {
    await supabase.auth.signOut();
    return { error: "Tu cuenta no tiene acceso al panel. Contacta a la coordinación." };
  }

  redirect("/admin");
}
