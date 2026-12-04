import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth/dal";
import { sanitizeAdminRedirect } from "@/lib/auth/session";
import "@/styles/admin-base.css";

export const metadata: Metadata = {
  title: "Acceso administrativo · ICC UNICAH",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{
    next?: string;
    motivo?: string;
  }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeAdminRedirect(params.next);
  const sesionRequerida = params.motivo === "sesion";

  // Si ya existe sesión verificada en servidor, redirigir directamente al panel.
  const session = await getAdminSession();
  if (session) {
    redirect(nextPath);
  }

  return (
    <main className="adm-login-split">
      {/* Columna izquierda: Identidad institucional sobria */}
      <section className="adm-login-brand">
        <div className="adm-login-brand-bg" aria-hidden="true" />
        <div className="adm-login-brand-scrim" aria-hidden="true" />

        <div className="adm-login-brand-inner">
          <Link href="/" className="adm-login-back-mobile">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M19 12H5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m11 6-6 6 6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Volver al portal</span>
          </Link>

          <div className="adm-brand-top">
            <Image
              src="/img/publico/emblema-unicah-blanco.svg"
              alt="Emblema oficial UNICAH"
              width={46}
              height={46}
              priority
              className="adm-brand-emblem-svg"
            />
            <span className="adm-brand-divider" aria-hidden="true" />
            <div className="adm-brand-text">
              <span className="adm-brand-title">ICC / UNICAH</span>
              <span className="adm-brand-subtitle">
                Facultad de Ingeniería en Ciencias de la Computación
              </span>
              <span className="adm-brand-subtitle-mobile">
                Panel Administrativo
              </span>
            </div>
          </div>

          <div className="adm-brand-hero">
            <h1 className="adm-brand-heading">Acceso administrativo</h1>
            <p className="adm-brand-desc">
              Entorno restringido para personal autorizado de la Facultad de
              Ingeniería en Ciencias de la Computación.
            </p>
          </div>

          <footer className="adm-brand-footer">
            <Link href="/" className="adm-login-back-link">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M19 12H5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="m11 6-6 6 6 6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Volver al portal público</span>
            </Link>
          </footer>
        </div>
      </section>

      {/* Columna derecha: Tarjeta de inicio de sesión */}
      <section className="adm-login-panel">
        <AdminLoginForm
          nextPath={nextPath}
          sesionRequerida={sesionRequerida}
          enlaceInvalido={params.motivo === "enlace"}
        />
        <p className="adm-login-mobile-footer">
          UNICAH · Acceso exclusivo para personal autorizado
        </p>
      </section>
    </main>
  );
}
