"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type { RolUsuarioAdmin, UsuarioAdmin } from "@/data/admin-modulos";
import { getAdminSession } from "@/lib/auth/dal";
import {
  estadoUsuarioADb,
  rolADb,
  usuarioDesdeDb,
  type UsuarioPanel,
} from "@/lib/data/mapeos";
import {
  formatearEspera,
  obtenerIpCliente,
  verificarLimiteTasa,
} from "@/lib/seguridad/rate-limit";
import {
  esHostValido,
  esUuidValido,
  validarCorreo,
  validarTexto,
} from "@/lib/seguridad/validacion";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mensajeError, type ResultadoAccion } from "./tipos";

const VENTANA_ACCION_MS = 15 * 60 * 1000;

async function verificarCoordinador(): Promise<ResultadoAccion<string>> {
  const sesion = await getAdminSession();
  if (!sesion) return { ok: false, error: "Tu sesión expiró. Inicia sesión nuevamente." };
  if (sesion.rol !== "COORDINADOR") {
    return { ok: false, error: "Solo el Coordinador puede administrar usuarios." };
  }
  return { ok: true, dato: sesion.sub };
}

const ES_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

/**
 * Resuelve la URL base del sitio de forma segura contra Host Header Injection.
 * En producción prioriza NEXT_PUBLIC_SITE_URL o VERCEL_URL y nunca confía en
 * cabeceras X-Forwarded-Host arbitrarias.
 */
async function urlDelSitio(): Promise<string> {
  const configurada = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configurada) {
    try {
      const parsed = new URL(configurada);
      const esHttpValido = parsed.protocol === "https:" || parsed.protocol === "http:";
      const esLocalConfig = ES_LOCAL.test(parsed.host);
      if (esHttpValido && (process.env.NODE_ENV !== "production" || !esLocalConfig)) {
        return parsed.origin;
      }
    } catch {
      // Continúa con el respaldo seguro.
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl && esHostValido(vercelUrl)) {
    return `https://${vercelUrl}`;
  }

  const h = await headers();
  const hostHeader = (h.get("host") ?? "localhost:3000").trim();
  const host = esHostValido(hostHeader) ? hostHeader : "localhost:3000";
  const protocolo = ES_LOCAL.test(host) ? "http" : "https";
  return `${protocolo}://${host}`;
}

function enlaceDeConfirmacion(sitio: string): string {
  return `${sitio}/admin/auth/confirmar?next=/admin/activar`;
}

export async function invitarUsuario(datos: {
  nombre: string;
  correo: string;
  rol: RolUsuarioAdmin;
}): Promise<ResultadoAccion<UsuarioPanel>> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;

  const limite = verificarLimiteTasa(`invitar:${permiso.dato}`, 10, VENTANA_ACCION_MS);
  if (!limite.permitido) {
    return {
      ok: false,
      error: `Has enviado demasiadas invitaciones seguidas. Espera ${formatearEspera(
        limite.reintentarEnSegundos
      )}.`,
    };
  }

  const nombreValido = validarTexto(datos.nombre, "El nombre", { requerido: true, max: 120 });
  if (!nombreValido.ok) return nombreValido;
  const nombre = nombreValido.valor;
  const correo = String(datos.correo ?? "").trim().toLowerCase();
  if (!validarCorreo(correo)) return { ok: false, error: "Ingresa un correo válido." };
  if (datos.rol !== "Coordinador" && datos.rol !== "Editor") {
    return { ok: false, error: "Rol no válido." };
  }

  if (!supabaseConfigurado()) {
    return {
      ok: true,
      dato: {
        id: `demo-${Date.now()}`,
        nombre,
        correo,
        rol: datos.rol,
        estado: "Pendiente",
        ultimoAcceso: "Sin acceso aún",
      },
    };
  }

  const admin = createSupabaseAdminClient();
  const sitio = await urlDelSitio();

  const { data, error } = await admin.auth.admin.inviteUserByEmail(correo, {
    data: { nombre },
    redirectTo: enlaceDeConfirmacion(sitio),
  });
  if (error || !data.user) {
    return {
      ok: false,
      error: error?.message?.includes("already")
        ? "Ese correo ya tiene una cuenta."
        : mensajeError(error),
    };
  }

  const { data: perfil, error: errorPerfil } = await admin
    .from("perfiles")
    .update({ nombre, rol: rolADb(datos.rol) })
    .eq("id", data.user.id)
    .select()
    .single();
  if (errorPerfil || !perfil) return { ok: false, error: mensajeError(errorPerfil) };

  revalidatePath("/admin/usuarios");
  return { ok: true, dato: usuarioDesdeDb(perfil) };
}

export async function actualizarAccesoUsuario(
  datos: UsuarioAdmin
): Promise<ResultadoAccion<UsuarioPanel>> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;
  if (datos.id === permiso.dato) {
    return { ok: false, error: "No puedes cambiar tu propio rol o estado." };
  }
  if (datos.rol !== "Coordinador" && datos.rol !== "Editor") {
    return { ok: false, error: "Rol no válido." };
  }
  if (datos.estado !== "Activo" && datos.estado !== "Pendiente" && datos.estado !== "Suspendido") {
    return { ok: false, error: "Estado no válido." };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: datos };
  if (!esUuidValido(String(datos.id))) {
    return { ok: false, error: "Identificador de usuario no válido." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("perfiles")
    .update({ rol: rolADb(datos.rol), estado: estadoUsuarioADb(datos.estado) })
    .eq("id", datos.id)
    .select()
    .single();
  if (error || !data) return { ok: false, error: mensajeError(error) };

  revalidatePath("/admin/usuarios");
  return { ok: true, dato: usuarioDesdeDb(data) };
}

export async function suspenderUsuario(usuario: UsuarioAdmin) {
  return actualizarAccesoUsuario({ ...usuario, estado: "Suspendido" });
}

export async function eliminarUsuario(id: string): Promise<ResultadoAccion> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;
  if (id === permiso.dato) return { ok: false, error: "No puedes eliminar tu propia cuenta." };
  if (!supabaseConfigurado()) return { ok: true, dato: undefined };
  if (!esUuidValido(id)) return { ok: false, error: "Identificador de usuario no válido." };

  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { ok: false, error: mensajeError(error) };

  revalidatePath("/admin/usuarios");
  return { ok: true, dato: undefined };
}

export async function reenviarInvitacion(id: string): Promise<ResultadoAccion> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;

  const limite = verificarLimiteTasa(`reenviar:${permiso.dato}`, 10, VENTANA_ACCION_MS);
  if (!limite.permitido) {
    return {
      ok: false,
      error: `Has reenviado demasiadas invitaciones. Espera ${formatearEspera(
        limite.reintentarEnSegundos
      )}.`,
    };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: undefined };
  if (!esUuidValido(id)) return { ok: false, error: "Identificador de usuario no válido." };

  const admin = createSupabaseAdminClient();
  const { data: perfil, error } = await admin
    .from("perfiles")
    .select("correo, nombre, estado")
    .eq("id", id)
    .maybeSingle();
  if (error || !perfil) return { ok: false, error: mensajeError(error) };
  if (perfil.estado !== "pendiente") {
    return { ok: false, error: "Este usuario ya activó su cuenta." };
  }

  const sitio = await urlDelSitio();
  const { error: errorInvitacion } = await admin.auth.admin.inviteUserByEmail(perfil.correo, {
    data: { nombre: perfil.nombre },
    redirectTo: enlaceDeConfirmacion(sitio),
  });
  if (!errorInvitacion) return { ok: true, dato: undefined };

  const { error: errorRecuperacion } = await admin.auth.resetPasswordForEmail(perfil.correo, {
    redirectTo: enlaceDeConfirmacion(sitio),
  });
  if (errorRecuperacion) return { ok: false, error: mensajeError(errorRecuperacion) };
  return { ok: true, dato: undefined };
}

export async function solicitarRecuperacionClave(correo: string): Promise<ResultadoAccion> {
  const limpio = String(correo ?? "").trim().toLowerCase();
  if (!validarCorreo(limpio)) return { ok: false, error: "Ingresa un correo válido." };

  const ip = await obtenerIpCliente();
  const limiteIp = verificarLimiteTasa(`recuperar:ip:${ip}`, 10, VENTANA_ACCION_MS);
  if (!limiteIp.permitido) {
    return {
      ok: false,
      error: `Demasiadas solicitudes. Espera ${formatearEspera(
        limiteIp.reintentarEnSegundos
      )} e intenta nuevamente.`,
    };
  }
  const limiteCorreo = verificarLimiteTasa(`recuperar:acct:${ip}:${limpio}`, 3, VENTANA_ACCION_MS);
  if (!limiteCorreo.permitido) {
    return {
      ok: false,
      error: `Ya enviaste varias solicitudes para este correo. Espera ${formatearEspera(
        limiteCorreo.reintentarEnSegundos
      )}.`,
    };
  }

  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

  const supabase = await createSupabaseServerClient();
  const sitio = await urlDelSitio();
  await supabase.auth.resetPasswordForEmail(limpio, {
    redirectTo: enlaceDeConfirmacion(sitio),
  });
  return { ok: true, dato: undefined };
}
