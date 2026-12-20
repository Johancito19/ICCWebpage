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

function asegurarRespuestaAdmin(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.headers.set("Pragma", "no-cache");
  res.headers.set("Referrer-Policy", "no-referrer");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
}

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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  if (
    pathname === "/admin/login" ||
    pathname === "/admin/activar" ||
    pathname.startsWith("/admin/auth/")
  ) {
    return asegurarRespuestaAdmin(response);
  }

  if (!user) {
    const redirect = redirigirALogin(request);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return asegurarRespuestaAdmin(redirect);
  }

  return asegurarRespuestaAdmin(response);
}

async function proxyDemo(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/activar" || pathname.startsWith("/admin/auth/")) {
    return asegurarRespuestaAdmin(NextResponse.redirect(new URL("/admin/login", request.url)));
  }

  const rawToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(rawToken);

  if (request.nextUrl.pathname === "/admin/login") {
    if (session) {
      const nextParam = sanitizeAdminRedirect(
        request.nextUrl.searchParams.get("next")
      );
      return asegurarRespuestaAdmin(NextResponse.redirect(new URL(nextParam, request.url)));
    }
    const res = NextResponse.next();
    if (rawToken) res.cookies.delete(ADMIN_SESSION_COOKIE);
    return asegurarRespuestaAdmin(res);
  }

  if (!session) {
    const res = redirigirALogin(request);
    if (rawToken) res.cookies.delete(ADMIN_SESSION_COOKIE);
    return asegurarRespuestaAdmin(res);
  }

  return asegurarRespuestaAdmin(NextResponse.next());
}

export async function proxy(request: NextRequest) {
  return supabaseConfigurado() ? proxySupabase(request) : proxyDemo(request);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
