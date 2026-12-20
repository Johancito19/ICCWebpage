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

function redirigirSeguro(url: URL): NextResponse {
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.headers.set("Pragma", "no-cache");
  res.headers.set("Referrer-Policy", "no-referrer");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");
  const destino = searchParams.get("next") === "/admin/activar" ? "/admin/activar" : "/admin";
  const enlaceInvalido = new URL("/admin/login?motivo=enlace", request.url);

  if (!supabaseConfigurado() || searchParams.has("error") || searchParams.has("error_code")) {
    return redirigirSeguro(enlaceInvalido);
  }

  if (tokenHash && type && TIPOS_VALIDOS.has(type)) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    });
    return redirigirSeguro(error ? enlaceInvalido : new URL(destino, request.url));
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return redirigirSeguro(error ? enlaceInvalido : new URL(destino, request.url));
  }

  const continuar = new URL("/admin/auth/continuar", request.url);
  continuar.searchParams.set("next", destino);
  return redirigirSeguro(continuar);
}
