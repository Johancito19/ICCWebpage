/** Resultado de una Server Action del panel. */
export type ResultadoAccion<T = undefined> =
  | { ok: true; dato: T }
  | { ok: false; error: string };

interface ErrorPostgrest {
  code?: string;
  message?: string;
}

/** Traduce errores de Supabase/Postgres a mensajes para el panel. */
export function mensajeError(error: ErrorPostgrest | null | undefined): string {
  switch (error?.code) {
    case "42501":
      return "No tienes permiso para realizar esta acción.";
    case "23505":
      return "Ya existe un registro con esos datos (nombre, título o correo repetido).";
    case "23514":
      return "Algún dato no cumple el formato permitido.";
    case "22007":
    case "22008":
      return "La fecha u hora no tiene un formato válido.";
    default:
      return error?.message ?? "No se pudo completar la acción. Intenta nuevamente.";
  }
}
