import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const TIPOS_VALIDOS: ReadonlySet<string> = new Set([
  "invite",
  "recovery",
  "magiclink",
  "signup",
  "email",
  "email_change",
]);

/**
 * Recibe los enlaces de los correos de Supabase (invitación y recuperación
 * de contraseña) y abre la sesión. Acepta los tres formatos posibles:
 *
 *  1. ?token_hash=…&type=…  → plantilla personalizada (supabase/README.md)
 *  2. ?code=…               → flujo PKCE
 *  3. #access_token=…       → plantilla por defecto de Supabase. El servidor
 *     no ve lo que va después de "#", así que se pasa a /admin/auth/continuar,
 *     que lo lee en el navegador (el navegador conserva el "#" al redirigir).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");
  const destino = searchParams.get("next") === "/admin/activar" ? "/admin/activar" : "/admin";
  const enlaceInvalido = new URL("/admin/login?motivo=enlace", request.url);

  if (!supabaseConfigurado() || searchParams.has("error") || searchParams.has("error_code")) {
    return NextResponse.redirect(enlaceInvalido);
  }

  if (tokenHash && type && TIPOS_VALIDOS.has(type)) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    });
    return NextResponse.redirect(error ? enlaceInvalido : new URL(destino, request.url));
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return NextResponse.redirect(error ? enlaceInvalido : new URL(destino, request.url));
  }

  const continuar = new URL("/admin/auth/continuar", request.url);
  continuar.searchParams.set("next", destino);
  return NextResponse.redirect(continuar);
}
