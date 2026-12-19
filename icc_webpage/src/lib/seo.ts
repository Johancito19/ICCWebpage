const ES_GITHUB_PAGES = process.env.GITHUB_PAGES === "true";
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

function normalizarOrigen(raw: string): string {
  const limpio = raw.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(limpio)) return limpio;
  return `https://${limpio}`;
}

/**
 * Resuelve automáticamente la URL base pública sin importar dónde se aloje el portal
 * (dominio propio unicah.edu, Vercel, Netlify, GitHub Pages o entorno local).
 */
export function obtenerUrlBase(): string {
  const configurada = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configurada) {
    const base = normalizarOrigen(configurada);
    if (BASE_PATH && !base.endsWith(BASE_PATH)) {
      return `${base}${BASE_PATH}`;
    }
    return base;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `${normalizarOrigen(vercelProd)}${BASE_PATH}`;
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `${normalizarOrigen(vercelPreview)}${BASE_PATH}`;
  }

  const netlifyUrl = process.env.URL?.trim();
  if (netlifyUrl) {
    return `${normalizarOrigen(netlifyUrl)}${BASE_PATH}`;
  }

  const ghRepo = process.env.GITHUB_REPOSITORY?.trim();
  if (ES_GITHUB_PAGES && ghRepo && ghRepo.includes("/")) {
    const [owner, repo] = ghRepo.split("/");
    return `https://${owner.toLowerCase()}.github.io/${repo}`;
  }

  return `http://localhost:3000${BASE_PATH}`;
}

/** Origen puro (protocolo + host) para `metadataBase` de Next.js. */
export function obtenerMetadataBase(): URL {
  const urlCompleta = obtenerUrlBase();
  return new URL(urlCompleta.endsWith("/") ? urlCompleta : `${urlCompleta}/`);
}

/**
 * Construye una URL canónica absoluta respetando `basePath` y `trailingSlash`
 * según el entorno de despliegue.
 */
export function urlAbsoluta(ruta: string): string {
  const base = obtenerUrlBase();
  const limpia = ruta.startsWith("/") ? ruta : `/${ruta}`;

  if (limpia === "/") {
    return `${base}/`;
  }

  const esArchivo = /\.[a-z0-9]{2,5}$/i.test(limpia);
  if (ES_GITHUB_PAGES && !esArchivo && !limpia.endsWith("/")) {
    return `${base}${limpia}/`;
  }

  return `${base}${limpia}`;
}

export const SITIO_SEO = {
  nombreCorto: "ICC · UNICAH",
  nombreFacultad: "Facultad de Ingeniería en Ciencias de la Computación",
  universidad: "Universidad Católica de Honduras",
  siglasUniversidad: "UNICAH",
  locale: "es_HN",
  idioma: "es-HN",
  pais: "HN",
  correoContacto: "registroscj@unicah.edu",
  telefonoContacto: "+504 9500-0563",
  redesSociales: [
    "https://www.facebook.com/iccunicah?locale=es_LA",
    "https://www.instagram.com/iccunicah/",
    "https://www.linkedin.com/school/universidad-cat%C3%B3lica-de-honduras-%27nuestra-se%C3%B1ora-reina-de-la-paz%27/",
  ],
} as const;
