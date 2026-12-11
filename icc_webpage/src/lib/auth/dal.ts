import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
  type RolAdmin,
} from "./session";

export type { RolAdmin } from "./session";

export interface SesionAdmin {
  sub: string;
  email: string;
  nombre: string;
  rol: RolAdmin;
  origen: "supabase" | "demo";
}

export const getAdminSession = cache(async (): Promise<SesionAdmin | null> => {
  if (supabaseConfigurado()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("id, nombre, correo, rol, estado")
      .eq("id", user.id)
      .maybeSingle();

    if (!perfil || perfil.estado !== "activo") return null;

    return {
      sub: perfil.id,
      email: perfil.correo,
      nombre: perfil.nombre,
      rol: perfil.rol,
      origen: "supabase",
    };
  }

  const cookieStore = await cookies();
  const payload = await verifySessionToken(
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value
  );
  if (!payload) return null;

  return {
    sub: payload.sub,
    email: payload.email,
    nombre: payload.nombre,
    rol: payload.rol,
    origen: "demo",
  };
});

export async function requireAdminSession(): Promise<SesionAdmin> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?motivo=sesion");
  }
  return session;
}

export async function requireCoordinador(): Promise<SesionAdmin> {
  const session = await requireAdminSession();
  if (session.rol !== "COORDINADOR") {
    redirect("/admin?motivo=permiso");
  }
  return session;
}

export async function setDemoSessionCookie(
  user: Pick<SesionAdmin, "sub" | "email" | "nombre" | "rol">,
  mantenerSesion: boolean
): Promise<void> {
  const { token, maxAge } = await createSessionToken(user, mantenerSesion);
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export async function clearDemoSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: ADMIN_SESSION_COOKIE, path: "/" });
}
