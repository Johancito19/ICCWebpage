const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const HOST_VALIDO = /^[a-z0-9.-]+(?::\d{1,5})?$/i;
const UUID_VALIDO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Valida URLs de navegación o descarga:
 * solo acepta rutas relativas ("/...") o URLs absolutas http/https.
 * Bloquea javascript:, data:, vbscript:, file: y rutas protocol-relative ("//evil.com").
 */
export function esUrlNavegacionSegura(url: string | null | undefined): url is string {
  if (!url || typeof url !== "string") return false;
  const limpio = url.trim();
  if (!limpio || limpio.length > 2048 || CONTROL_CHARS.test(limpio)) return false;

  if (limpio.startsWith("/")) {
    return !limpio.startsWith("//") && !limpio.includes("\\");
  }

  try {
    const parsed = new URL(limpio);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizarUrlNavegacion(
  url: string | null | undefined,
  respaldo: string
): string {
  return esUrlNavegacionSegura(url) ? url.trim() : respaldo;
}

/**
 * Valida URLs de recursos (imágenes o PDFs almacenados en Storage o /public).
 * No permite SVG externos ni esquemas peligrosos como javascript: o data:.
 */
export function esUrlRecursoSegura(url: string | null | undefined): url is string {
  if (!esUrlNavegacionSegura(url)) return false;
  const sinQuery = url.trim().split(/[?#]/)[0].toLowerCase();
  if (sinQuery.endsWith(".svg")) {
    // Solo se permiten los SVG locales estáticos del diseño (/img/...), nunca SVG remotos subidos.
    return url.trim().startsWith("/img/");
  }
  return true;
}

export function sanitizarUrlRecurso(
  url: string | null | undefined
): string | null {
  if (!url || !url.trim()) return null;
  return esUrlRecursoSegura(url) ? url.trim() : null;
}

export function validarTexto(
  valor: unknown,
  etiqueta: string,
  opciones: { requerido?: boolean; min?: number; max: number }
): { ok: true; valor: string } | { ok: false; error: string } {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (CONTROL_CHARS.test(texto.replace(/[\r\n\t]/g, ""))) {
    return { ok: false, error: `${etiqueta} contiene caracteres no permitidos.` };
  }
  if (opciones.requerido && texto.length === 0) {
    return { ok: false, error: `${etiqueta} es obligatorio.` };
  }
  if (opciones.min && texto.length > 0 && texto.length < opciones.min) {
    return {
      ok: false,
      error: `${etiqueta} debe tener al menos ${opciones.min} caracteres.`,
    };
  }
  if (texto.length > opciones.max) {
    return {
      ok: false,
      error: `${etiqueta} no puede superar los ${opciones.max} caracteres.`,
    };
  }
  return { ok: true, valor: texto };
}

export function validarCorreo(correo: string): boolean {
  const limpio = correo.trim().toLowerCase();
  return limpio.length <= 254 && CORREO_VALIDO.test(limpio);
}

export function validarContrasenaSegura(password: string): string | null {
  if (password.length < 10) {
    return "La contraseña debe tener al menos 10 caracteres.";
  }
  if (password.length > 128) {
    return "La contraseña no puede superar los 128 caracteres.";
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "La contraseña debe incluir al menos una mayúscula, una minúscula y un número.";
  }
  return null;
}

export function esUuidValido(id: string): boolean {
  return UUID_VALIDO.test(id);
}

export function esFechaIsoValida(fecha: string): boolean {
  if (!FECHA_ISO.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    d.getUTCFullYear() === anio &&
    d.getUTCMonth() === mes - 1 &&
    d.getUTCDate() === dia
  );
}

export function esHostValido(host: string): boolean {
  return host.length > 0 && host.length <= 253 && HOST_VALIDO.test(host) && !host.includes("..");
}
