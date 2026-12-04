import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Recibe los enlaces de los correos de Supabase (invitación y recuperación
 * de contraseña), valida el token y abre la sesión. Ver supabase/README.md
 * para configurar las plantillas de correo.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next");
  const destino = next === "/admin/activar" ? next : "/admin";

  if (supabaseConfigurado() && tokenHash && type) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      return NextResponse.redirect(new URL(destino, request.url));
    }
  }

  return NextResponse.redirect(new URL("/admin/login?motivo=enlace", request.url));
}
