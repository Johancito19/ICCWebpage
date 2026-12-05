"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ActivarState {
  error?: string;
}

export async function crearContrasena(
  _prev: ActivarState | undefined,
  formData: FormData
): Promise<ActivarState> {
  const password = String(formData.get("password") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (password.length < 10) {
    return { error: "La contraseña debe tener al menos 10 caracteres." };
  }
  if (password !== confirmar) {
    return { error: "Las contraseñas no coinciden." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: "No se pudo guardar la contraseña. Solicita un nuevo enlace." };
  }

  // Marca el acceso y activa al usuario invitado.
  const { data: perfil } = await supabase.rpc("registrar_acceso");
  if (!perfil || perfil.estado !== "activo") {
    await supabase.auth.signOut();
    return { error: "Tu cuenta no tiene acceso al panel. Contacta a la coordinación." };
  }

  redirect("/admin");
}
