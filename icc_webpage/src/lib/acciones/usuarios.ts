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
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mensajeError, type ResultadoAccion } from "./tipos";

/*
 * Gestión de usuarios del panel. Solo Coordinador.
 * Invitar y eliminar usan la clave secreta (SUPABASE_SECRET_KEY) en servidor.
 */

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function verificarCoordinador(): Promise<ResultadoAccion<string>> {
  const sesion = await getAdminSession();
  if (!sesion) return { ok: false, error: "Tu sesión expiró. Inicia sesión nuevamente." };
  if (sesion.rol !== "COORDINADOR") {
    return { ok: false, error: "Solo el Coordinador puede administrar usuarios." };
  }
  return { ok: true, dato: sesion.sub };
}

async function urlDelSitio(): Promise<string> {
  const configurada = process.env.NEXT_PUBLIC_SITE_URL;
  if (configurada) return configurada.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

export async function invitarUsuario(datos: {
  nombre: string;
  correo: string;
  rol: RolUsuarioAdmin;
}): Promise<ResultadoAccion<UsuarioPanel>> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;

  const nombre = datos.nombre.trim();
  const correo = datos.correo.trim().toLowerCase();
  if (!nombre) return { ok: false, error: "Escribe el nombre del usuario." };
  if (!CORREO_VALIDO.test(correo)) return { ok: false, error: "Ingresa un correo válido." };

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
    redirectTo: `${sitio}/admin/auth/confirmar?next=/admin/activar`,
  });
  if (error || !data.user) {
    return {
      ok: false,
      error: error?.message?.includes("already")
        ? "Ese correo ya tiene una cuenta."
        : mensajeError(error),
    };
  }

  // El trigger crea el perfil como EDITOR/pendiente; aquí se asigna el rol elegido.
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

  if (!supabaseConfigurado()) return { ok: true, dato: datos };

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

  // Borrar el usuario de Auth elimina también su perfil (ON DELETE CASCADE).
  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { ok: false, error: mensajeError(error) };

  revalidatePath("/admin/usuarios");
  return { ok: true, dato: undefined };
}

/** Vuelve a enviar el correo de invitación a un usuario pendiente. */
export async function reenviarInvitacion(id: string): Promise<ResultadoAccion> {
  const permiso = await verificarCoordinador();
  if (!permiso.ok) return permiso;
  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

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
    redirectTo: `${sitio}/admin/auth/confirmar?next=/admin/activar`,
  });
  if (errorInvitacion) return { ok: false, error: mensajeError(errorInvitacion) };
  return { ok: true, dato: undefined };
}

/**
 * "¿Olvidaste tu clave?": envía un correo para crear una nueva contraseña.
 * Siempre responde ok para no revelar qué correos existen.
 */
export async function solicitarRecuperacionClave(correo: string): Promise<ResultadoAccion> {
  const limpio = correo.trim().toLowerCase();
  if (!CORREO_VALIDO.test(limpio)) return { ok: false, error: "Ingresa un correo válido." };
  if (!supabaseConfigurado()) return { ok: true, dato: undefined };

  const supabase = await createSupabaseServerClient();
  const sitio = await urlDelSitio();
  await supabase.auth.resetPasswordForEmail(limpio, {
    redirectTo: `${sitio}/admin/auth/confirmar?next=/admin/activar`,
  });
  return { ok: true, dato: undefined };
}
