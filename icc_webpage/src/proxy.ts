import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  ADMIN_SESSION_COOKIE,
  sanitizeAdminRedirect,
  verifySessionToken,
} from "@/lib/auth/session";
import {
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
  supabaseConfigurado,
} from "@/lib/supabase/config";
import {
  ajustarOpcionesCookie,
  COOKIE_SESION_TEMPORAL,
} from "@/lib/supabase/cookies";

function redirigirALogin(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("motivo", "sesion");
  const destino = sanitizeAdminRedirect(`${pathname}${search}`);
  if (destino !== "/admin") {
    loginUrl.searchParams.set("next", destino);
  }
  return NextResponse.redirect(loginUrl);
}

function noIndexar(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

/**
 * Supabase: refresca la sesión (cookies) en cada petición al panel y
 * redirige al login si no hay usuario. El rol y el estado del perfil se
 * validan después en servidor (src/lib/auth/dal.ts).
 */
async function proxySupabase(request: NextRequest): Promise<NextResponse> {
  const sesionTemporal =
    request.cookies.get(COOKIE_SESION_TEMPORAL)?.value === "1";
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(
            name,
            value,
            ajustarOpcionesCookie(value, options, sesionTemporal)
          )
        );
      },
    },
  });

  // No poner código entre createServerClient y getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // El login y el flujo de invitación deciden por sí mismos qué mostrar
  // (así un usuario suspendido no entra en un bucle de redirecciones).
  const { pathname } = request.nextUrl;
  if (
    pathname === "/admin/login" ||
    pathname === "/admin/activar" ||
    pathname.startsWith("/admin/auth/")
  ) {
    return noIndexar(response);
  }

  if (!user) {
    const redirect = redirigirALogin(request);
    // Conservar las cookies que Supabase haya actualizado.
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return noIndexar(redirect);
  }

  return noIndexar(response);
}

/** Modo demo (sin Supabase): cookie firmada con HMAC. */
async function proxyDemo(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/activar" || pathname.startsWith("/admin/auth/")) {
    return noIndexar(NextResponse.redirect(new URL("/admin/login", request.url)));
  }

  const rawToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(rawToken);

  if (request.nextUrl.pathname === "/admin/login") {
    if (session) {
      const nextParam = sanitizeAdminRedirect(
        request.nextUrl.searchParams.get("next")
      );
      return noIndexar(NextResponse.redirect(new URL(nextParam, request.url)));
    }
    const res = NextResponse.next();
    if (rawToken) res.cookies.delete(ADMIN_SESSION_COOKIE);
    return noIndexar(res);
  }

  if (!session) {
    const res = redirigirALogin(request);
    if (rawToken) res.cookies.delete(ADMIN_SESSION_COOKIE);
    return noIndexar(res);
  }

  return noIndexar(NextResponse.next());
}

export async function proxy(request: NextRequest) {
  return supabaseConfigurado() ? proxySupabase(request) : proxyDemo(request);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
