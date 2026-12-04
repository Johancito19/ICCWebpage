import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  AdminSessionPayload,
  createSessionToken,
  verifySessionToken,
} from "./session";

/**
 * Lee y verifica criptográficamente la sesión administrativa desde la cookie HttpOnly.
 * Memoizado por petición con React.cache().
 */
export const getAdminSession = cache(
  async (): Promise<AdminSessionPayload | null> => {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    return verifySessionToken(token);
  }
);

/**
 * Data Access Layer (DAL): exige sesión administrativa válida en servidor.
 * Usar en Server Components, Layouts protegidos y Server Actions.
 */
export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?motivo=sesion");
  }
  return session;
}

export async function setAdminSessionCookie(
  user: Pick<AdminSessionPayload, "sub" | "email" | "nombre" | "rol">,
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

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({
    name: ADMIN_SESSION_COOKIE,
    path: "/",
  });
}
