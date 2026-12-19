const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function conBase(ruta: string): string {
  if (!BASE_PATH || !ruta.startsWith("/")) return ruta;
  if (ruta === BASE_PATH || ruta.startsWith(`${BASE_PATH}/`)) return ruta;
  return `${BASE_PATH}${ruta}`;
}

export interface FuentesImagen {
  escritorio: string;
  tablet: string;
  movil: string;
  esResponsiva: boolean;
}

const PATRON_LOCAL = /^\/img\/publico\/([^/]+)\.webp$/;

const IMAGENES_CON_VARIANTES = new Set([
  "area-datos",
  "area-redes",
  "area-software",
  "noticia-encuentro",
  "noticia-equipo",
  "noticia-proyecto",
  "quienes-somos",
]);

export function fuentesImagen(url: string): FuentesImagen {
  const local = PATRON_LOCAL.exec(url);
  if (local && IMAGENES_CON_VARIANTES.has(local[1])) {
    const base = `/img/publico/${local[1]}`;
    return {
      escritorio: conBase(`${base}.webp`),
      tablet: conBase(`${base}-tablet.webp`),
      movil: conBase(`${base}-movil.webp`),
      esResponsiva: true,
    };
  }
  const resuelta = conBase(url);
  return {
    escritorio: resuelta,
    tablet: resuelta,
    movil: resuelta,
    esResponsiva: false,
  };
}

export function esUrlImagen(url: string | null | undefined): url is string {
  if (!url) return false;
  const limpio = url.trim();
  return /^(https?:|blob:|data:)/i.test(limpio) || limpio.startsWith("/");
}

const TITULOS_ACADEMICOS = /^(ing|m\.?sc|msc|dr|dra|lic|licda|mtr[oa]|ph\.?d|arq)\.?$/i;

export function inicialesNombre(nombre: string): string {
  const partes = nombre
    .trim()
    .split(/\s+/)
    .filter((p) => p && !TITULOS_ACADEMICOS.test(p));
  if (partes.length === 0) return "?";
  const primera = partes[0][0];
  const ultima = partes.length > 2 ? partes[2][0] : partes[1]?.[0] ?? "";
  return `${primera}${ultima}`.toUpperCase();
}
