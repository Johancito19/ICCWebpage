import "server-only";
import { headers } from "next/headers";

interface RegistroLimite {
  intentos: number[];
}

export interface ResultadoLimite {
  permitido: boolean;
  reintentarEnSegundos: number;
}

const MAX_ENTRADAS = 5000;
const registros = new Map<string, RegistroLimite>();

function limpiarRegistrosExpirados(ahora: number, ventanaMs: number): void {
  if (registros.size < 200) return;
  for (const [clave, valor] of registros.entries()) {
    const vigentes = valor.intentos.filter((t) => ahora - t < ventanaMs);
    if (vigentes.length === 0) {
      registros.delete(clave);
    } else {
      valor.intentos = vigentes;
    }
  }
  if (registros.size > MAX_ENTRADAS) {
    const sobrantes = registros.size - MAX_ENTRADAS;
    let borrados = 0;
    for (const clave of registros.keys()) {
      registros.delete(clave);
      borrados += 1;
      if (borrados >= sobrantes) break;
    }
  }
}

/** Obtiene la IP del cliente desde las cabeceras de proxy de Vercel/Nginx/Cloudflare. */
export async function obtenerIpCliente(): Promise<string> {
  const h = await headers();
  const candidatos = [
    h.get("x-vercel-forwarded-for"),
    h.get("cf-connecting-ip"),
    h.get("x-forwarded-for"),
    h.get("x-real-ip"),
  ];

  for (const raw of candidatos) {
    if (!raw) continue;
    const primera = raw.split(",")[0]?.trim();
    if (primera && /^[0-9a-fA-F:.]{3,45}$/.test(primera)) {
      return primera;
    }
  }

  return "ip-desconocida";
}

/**
 * Aplica límite de peticiones por ventana deslizante.
 * Si `registrarIntento` es false, solo consulta si está bloqueado.
 */
export function verificarLimiteTasa(
  clave: string,
  maxIntentos: number,
  ventanaMs: number,
  registrarIntento = true
): ResultadoLimite {
  const ahora = Date.now();
  limpiarRegistrosExpirados(ahora, ventanaMs);

  const actual = registros.get(clave);
  const vigentes = actual
    ? actual.intentos.filter((t) => ahora - t < ventanaMs)
    : [];

  if (vigentes.length >= maxIntentos) {
    const masAntiguo = vigentes[0] ?? ahora;
    const restanteMs = Math.max(1000, ventanaMs - (ahora - masAntiguo));
    registros.set(clave, { intentos: vigentes });
    return {
      permitido: false,
      reintentarEnSegundos: Math.ceil(restanteMs / 1000),
    };
  }

  if (registrarIntento) {
    vigentes.push(ahora);
    registros.set(clave, { intentos: vigentes });
  }

  return { permitido: true, reintentarEnSegundos: 0 };
}

/** Registra un intento fallido (útil para login: solo cuenta cuando falla). */
export function registrarIntentoFallido(clave: string, ventanaMs: number): void {
  const ahora = Date.now();
  const actual = registros.get(clave);
  const vigentes = actual
    ? actual.intentos.filter((t) => ahora - t < ventanaMs)
    : [];
  vigentes.push(ahora);
  registros.set(clave, { intentos: vigentes });
}

/** Limpia el historial tras una autenticación exitosa. */
export function reiniciarLimiteTasa(clave: string): void {
  registros.delete(clave);
}

export function formatearEspera(segundos: number): string {
  if (segundos < 60) return `${segundos} segundos`;
  const minutos = Math.ceil(segundos / 60);
  return minutos === 1 ? "1 minuto" : `${minutos} minutos`;
}
