"use client";

import { useActionState } from "react";
import { crearContrasena, type ActivarState } from "./actions";

export default function FormularioActivar({ correo }: { correo: string }) {
  const [state, formAction, pending] = useActionState<ActivarState | undefined, FormData>(
    crearContrasena,
    undefined
  );

  return (
    <form action={formAction} className="adm-login-form" noValidate>
      {state?.error && (
        <div className="adm-error-box" role="alert">
          <p className="adm-error-msg">{state.error}</p>
        </div>
      )}

      <div className="adm-form-group">
        <label className="adm-label" htmlFor="correo-activar">Correo</label>
        <input
          id="correo-activar"
          className="input-base adm-login-input"
          value={correo}
          readOnly
          autoComplete="username"
        />
      </div>

      <div className="adm-form-group">
        <label className="adm-label" htmlFor="password">Nueva contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={10}
          maxLength={128}
          required
          autoComplete="new-password"
          className="input-base adm-login-input"
          placeholder="Mín. 10 caracteres, mayúscula, minúscula y número"
        />
      </div>

      <div className="adm-form-group">
        <label className="adm-label" htmlFor="confirmar">Confirmar contraseña</label>
        <input
          id="confirmar"
          name="confirmar"
          type="password"
          minLength={10}
          maxLength={128}
          required
          autoComplete="new-password"
          className="input-base adm-login-input"
        />
      </div>

      <button type="submit" className="btn-amarillo adm-btn-full" disabled={pending}>
        {pending ? "Guardando..." : "Guardar y entrar al panel"}
      </button>
    </form>
  );
}
