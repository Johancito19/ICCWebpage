export const COOKIE_SESION_TEMPORAL = "icc_sesion_temporal";

type OpcionesCookie = { maxAge?: number } & Record<string, unknown>;

export function ajustarOpcionesCookie<T extends OpcionesCookie>(
  value: string,
  options: T,
  sesionTemporal: boolean
): T {
  if (!sesionTemporal || !value || options.maxAge === 0) return options;
  const { maxAge: _omitido, ...resto } = options;
  void _omitido;
  return resto as T;
}
