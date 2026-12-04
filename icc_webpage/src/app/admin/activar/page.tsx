import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import FormularioActivar from "./FormularioActivar";
import "@/styles/admin-base.css";

export const metadata: Metadata = {
  title: "Crear contraseña · ICC UNICAH",
  robots: { index: false, follow: false },
};

/** Página a la que llegan los enlaces de invitación y de recuperación. */
export default async function ActivarPage() {
  // Siempre se renderiza por petición (depende de la sesión).
  await connection();
  if (!supabaseConfigurado()) redirect("/admin/login");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?motivo=enlace");

  return (
    <main className="adm-login-split">
      <section className="adm-login-panel" style={{ gridColumn: "1 / -1" }}>
        <div className="tarjeta adm-login-card">
          <div className="adm-login-header">
            <span className="etiqueta-seccion">ACCESO AL PANEL</span>
            <h1 className="adm-login-title">Crea tu contraseña</h1>
            <p className="adm-login-subtitle">
              Define la contraseña con la que entrarás al panel de ICC · UNICAH.
            </p>
          </div>
          <FormularioActivar correo={user.email ?? ""} />
        </div>
      </section>
    </main>
  );
}
