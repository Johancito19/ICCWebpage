"use client";

import { useActionState, useState } from "react";
import {
  iniciarSesionAdmin,
  type LoginActionState,
} from "@/app/admin/login/actions";
import { solicitarRecuperacionClave } from "@/lib/acciones/usuarios";

interface AdminLoginFormProps {
  nextPath: string;
  sesionRequerida: boolean;
  enlaceInvalido?: boolean;
}

export default function AdminLoginForm({
  nextPath,
  sesionRequerida,
  enlaceInvalido = false,
}: AdminLoginFormProps) {
  const [state, formAction, pending] = useActionState<
    LoginActionState | undefined,
    FormData
  >(iniciarSesionAdmin, undefined);
  const [mostrarClave, setMostrarClave] = useState(false);
  const [modoRecuperar, setModoRecuperar] = useState(false);
  const [correoRecuperar, setCorreoRecuperar] = useState("");
  const [enviandoRecuperar, setEnviandoRecuperar] = useState(false);
  const [estadoRecuperar, setEstadoRecuperar] = useState<{
    tipo: "exito" | "error";
    mensaje: string;
  } | null>(null);

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviandoRecuperar) return;
    setEstadoRecuperar(null);
    setEnviandoRecuperar(true);
    try {
      const res = await solicitarRecuperacionClave(correoRecuperar);
      if (res.ok) {
        setEstadoRecuperar({
          tipo: "exito",
          mensaje:
            "Si el correo tiene acceso al panel, recibirás un enlace para crear una nueva contraseña.",
        });
      } else {
        setEstadoRecuperar({ tipo: "error", mensaje: res.error });
      }
    } catch {
      setEstadoRecuperar({
        tipo: "error",
        mensaje: "No se pudo enviar la solicitud. Intenta nuevamente.",
      });
    } finally {
      setEnviandoRecuperar(false);
    }
  };

  if (modoRecuperar) {
    return (
      <div className="adm-login-card">
        <div className="adm-login-header">
          <h2 className="adm-login-title">Recuperar contraseña</h2>
          <p className="adm-login-subtitle">
            Ingresa tu correo institucional para recibir un enlace de restablecimiento.
          </p>
        </div>

        {estadoRecuperar && (
          <div
            className={`adm-login-alert ${
              estadoRecuperar.tipo === "exito" ? "adm-login-alert-success" : ""
            }`}
            role={estadoRecuperar.tipo === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            <div className="adm-login-alert-body">
              <strong className="adm-login-alert-title">
                {estadoRecuperar.tipo === "exito"
                  ? "Solicitud enviada"
                  : "Revisa tu correo"}
              </strong>
              <p className="adm-login-alert-msg">{estadoRecuperar.mensaje}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleRecuperar} className="adm-login-form" noValidate>
          <div className="adm-form-group">
            <label htmlFor="correo-recuperar" className="adm-label">
              Correo institucional
            </label>
            <div className="adm-input-wrap">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                className="adm-input-icon"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="4"
                  width="20"
                  height="16"
                  rx="2.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M22 6.5L12.97 12.22C12.38 12.59 11.62 12.59 11.03 12.22L2 6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                id="correo-recuperar"
                name="correoRecuperar"
                type="email"
                autoComplete="username"
                placeholder="usuario@unicah.edu"
                className="adm-login-field"
                value={correoRecuperar}
                onChange={(e) => setCorreoRecuperar(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={enviandoRecuperar}
            className="btn-amarillo adm-login-submit"
          >
            <span>{enviandoRecuperar ? "Enviando..." : "Enviar enlace"}</span>
          </button>

          <div className="adm-login-row">
            <button
              type="button"
              className="adm-login-link"
              onClick={() => {
                setModoRecuperar(false);
                setEstadoRecuperar(null);
              }}
            >
              Volver a iniciar sesión
            </button>
          </div>
        </form>

        <div className="adm-login-card-footer">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            className="adm-shield-icon"
            aria-hidden="true"
          >
            <path
              d="M12 2.5L4.5 5.8v5.5c0 4.9 3.2 9.2 7.5 10.5 4.3-1.3 7.5-5.6 7.5-10.5V5.8L12 2.5z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="m9 12.2 2 2 4-4.2"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Acceso exclusivo para personal autorizado de ICC · UNICAH</span>
        </div>
      </div>
    );
  }

  const errorBanner = state?.error
    ? {
        titulo: "No se pudo iniciar sesión",
        mensaje: state.error,
      }
    : enlaceInvalido
      ? {
          titulo: "Enlace no válido",
          mensaje: "El enlace del correo expiró o ya fue usado. Pide uno nuevo a la coordinación.",
        }
      : sesionRequerida
      ? {
          titulo: "Sesión requerida",
          mensaje: "Inicia sesión con tu cuenta institucional para continuar.",
        }
      : null;

  return (
    <div className="adm-login-card">
      <div className="adm-login-header">
        <h2 className="adm-login-title">Iniciar sesión</h2>
        <p className="adm-login-subtitle">
          Ingresa tus credenciales institucionales para continuar.
        </p>
      </div>

      {errorBanner && (
        <div className="adm-login-alert" role="alert" aria-live="polite">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            className="adm-login-alert-icon"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M12 8v4.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="12" cy="16" r="0.9" fill="currentColor" />
          </svg>
          <div className="adm-login-alert-body">
            <strong className="adm-login-alert-title">
              {errorBanner.titulo}
            </strong>
            <p className="adm-login-alert-msg">{errorBanner.mensaje}</p>
          </div>
        </div>
      )}

      <form action={formAction} className="adm-login-form" noValidate>
        <input type="hidden" name="next" value={nextPath} />

        <div className="adm-form-group">
          <label htmlFor="correo" className="adm-label">
            Correo institucional
          </label>
          <div
            className={`adm-input-wrap ${
              state?.fieldErrors?.correo ? "adm-input-wrap-error" : ""
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="adm-input-icon"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="4"
                width="20"
                height="16"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M22 6.5L12.97 12.22C12.38 12.59 11.62 12.59 11.03 12.22L2 6.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <input
              id="correo"
              name="correo"
              type="email"
              autoComplete="username"
              placeholder="usuario@unicah.edu"
              className="adm-login-field"
              aria-invalid={Boolean(state?.fieldErrors?.correo)}
            />
          </div>
          {state?.fieldErrors?.correo && (
            <span className="adm-field-error">{state.fieldErrors.correo}</span>
          )}
        </div>

        <div className="adm-form-group">
          <label htmlFor="password" className="adm-label">
            Contraseña
          </label>
          <div
            className={`adm-input-wrap ${
              state?.fieldErrors?.password ? "adm-input-wrap-error" : ""
            }`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="adm-input-icon"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="11"
                width="18"
                height="11"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <path
                d="M7 11V7a5 5 0 0 1 10 0v4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <input
              id="password"
              name="password"
              type={mostrarClave ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="adm-login-field"
              aria-invalid={Boolean(state?.fieldErrors?.password)}
            />
            <button
              type="button"
              className="adm-input-toggle"
              onClick={() => setMostrarClave((prev) => !prev)}
              aria-label={
                mostrarClave ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              aria-pressed={mostrarClave}
            >
              {mostrarClave ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 3l18 18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10.58 10.58a3 3 0 0 0 4.24 4.24"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9.88 5.09A10.94 10.94 0 0 1 12 4.9c5.13 0 8.65 3.63 9.94 6.75a1 1 0 0 1 0 .7 11.7 11.7 0 0 1-3.17 4.46M6.61 6.61A11.7 11.7 0 0 0 2.06 11.65a1 1 0 0 0 0 .7C3.35 15.47 6.87 19.1 12 19.1c1.38 0 2.66-.27 3.84-.74"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="3"
                    stroke="currentColor"
                    strokeWidth="1.75"
                  />
                </svg>
              )}
            </button>
          </div>
          {state?.fieldErrors?.password && (
            <span className="adm-field-error">
              {state.fieldErrors.password}
            </span>
          )}
        </div>

        <div className="adm-login-row">
          <label className="adm-checkbox-label">
            <input
              type="checkbox"
              name="mantenerSesion"
              defaultChecked
              className="adm-checkbox"
            />
            <span>Mantener sesión</span>
          </label>

          <button
            type="button"
            className="adm-login-link"
            onClick={() => {
              setModoRecuperar(true);
              setEstadoRecuperar(null);
            }}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="btn-amarillo adm-login-submit"
        >
          <span>{pending ? "Ingresando..." : "Iniciar sesión"}</span>
          {!pending && (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="adm-submit-arrow"
              aria-hidden="true"
            >
              <path
                d="M5 12h14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="m13 6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </form>

      <div className="adm-login-card-footer">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          className="adm-shield-icon"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L4.5 5.8v5.5c0 4.9 3.2 9.2 7.5 10.5 4.3-1.3 7.5-5.6 7.5-10.5V5.8L12 2.5z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="m9 12.2 2 2 4-4.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Acceso exclusivo para personal autorizado de ICC · UNICAH</span>
      </div>
    </div>
  );
}
