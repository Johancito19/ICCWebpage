/**
 * Preferencia "Mantener sesión iniciada".
 * Si el usuario NO la marca, se guarda esta cookie y las cookies de Supabase
 * se escriben sin maxAge (se borran al cerrar el navegador).
 */
export const COOKIE_SESION_TEMPORAL = "icc_sesion_temporal";

type OpcionesCookie = { maxAge?: number } & Record<string, unknown>;

export function ajustarOpcionesCookie<T extends OpcionesCookie>(
  value: string,
  options: T,
  sesionTemporal: boolean
): T {
  // Las cookies que se borran llegan con value vacío o maxAge 0: se respetan.
  if (!sesionTemporal || !value || options.maxAge === 0) return options;
  const { maxAge: _omitido, ...resto } = options;
  void _omitido;
  return resto as T;
}
