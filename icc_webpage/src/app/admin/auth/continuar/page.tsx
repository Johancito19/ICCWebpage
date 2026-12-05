import type { Metadata } from "next";
import ContinuarSesion from "./ContinuarSesion";
import "@/styles/admin-base.css";

export const metadata: Metadata = {
  title: "Abriendo tu acceso · ICC UNICAH",
  robots: { index: false, follow: false },
};

/** Paso intermedio para enlaces de correo que traen la sesión después de "#". */
export default function ContinuarPage() {
  return (
    <main className="adm-login-split">
      <section className="adm-login-panel" style={{ gridColumn: "1 / -1" }}>
        <div className="tarjeta adm-login-card">
          <div className="adm-login-header">
            <span className="etiqueta-seccion">ACCESO AL PANEL</span>
            <h1 className="adm-login-title">Abriendo tu acceso…</h1>
            <ContinuarSesion />
          </div>
        </div>
      </section>
    </main>
  );
}
