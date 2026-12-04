import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  sanitizeAdminRedirect,
  verifySessionToken,
} from "@/lib/auth/session";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const rawToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifySessionToken(rawToken);
  const esRutaLogin = pathname === "/admin/login";

  if (esRutaLogin) {
    if (session) {
      const nextParam = sanitizeAdminRedirect(
        request.nextUrl.searchParams.get("next")
      );
      const res = NextResponse.redirect(new URL(nextParam, request.url));
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (rawToken && !session) {
      res.cookies.delete(ADMIN_SESSION_COOKIE);
    }
    return res;
  }

  if (!session) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("motivo", "sesion");
    const destino = sanitizeAdminRedirect(`${pathname}${search}`);
    if (destino !== "/admin") {
      loginUrl.searchParams.set("next", destino);
    }

    const res = NextResponse.redirect(loginUrl);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (rawToken) {
      res.cookies.delete(ADMIN_SESSION_COOKIE);
    }
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
