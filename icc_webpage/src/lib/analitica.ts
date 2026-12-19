export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";

export const EVENTOS_CONVERSION_SEO = [
  "clic_admisiones",
  "clic_cta_hero",
  "descarga_plan_estudios",
  "contacto_coordinacion",
  "participacion_voz_estudiantil",
  "clic_red_social",
  "clic_aliado_vinculacion",
] as const;

export type EventoConversionSeo = (typeof EVENTOS_CONVERSION_SEO)[number];

export function esEventoConversionSeo(
  valor: string | undefined
): valor is EventoConversionSeo {
  if (!valor) return false;
  return (EVENTOS_CONVERSION_SEO as readonly string[]).includes(valor);
}

export interface MetricaWebVital {
  id: string;
  name: string;
  value: number;
  delta?: number;
  rating?: "good" | "needs-improvement" | "poor";
  navigationType?: string;
}

type ParametrosAnalitica = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      comando: "config" | "event" | "js",
      objetivo: string | Date,
      parametros?: ParametrosAnalitica
    ) => void;
  }
}

function obtenerGtag(): Window["gtag"] | null {
  if (typeof window === "undefined" || !GA_MEASUREMENT_ID) return null;

  if (typeof window.gtag !== "function") {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // Estándar oficial de gtag.js: encola arguments en dataLayer antes de que cargue el script remoto
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }

  return window.gtag;
}

export function registrarVistaPagina(rutaCompleta: string): void {
  const gtag = obtenerGtag();
  if (!gtag) return;

  gtag("event", "page_view", {
    page_path: rutaCompleta,
    page_location: window.location.href,
    page_title: document.title,
    send_to: GA_MEASUREMENT_ID,
  });
}

export function registrarEventoSeo(
  evento: EventoConversionSeo,
  parametros: ParametrosAnalitica = {}
): void {
  const gtag = obtenerGtag();
  if (!gtag) return;

  gtag("event", evento, {
    ...parametros,
    ruta_origen: parametros.ruta_origen ?? window.location.pathname,
  });
}

export function registrarWebVital(metrica: MetricaWebVital): void {
  const gtag = obtenerGtag();
  if (!gtag) return;

  const valorEntero = Math.round(
    metrica.name === "CLS" ? metrica.value * 1000 : metrica.value
  );

  gtag("event", metrica.name, {
    event_category: "Web Vitals",
    value: valorEntero,
    metric_id: metrica.id,
    metric_value: Number(metrica.value.toFixed(4)),
    metric_delta:
      typeof metrica.delta === "number"
        ? Number(metrica.delta.toFixed(4))
        : undefined,
    metric_rating: metrica.rating,
    navigation_type: metrica.navigationType,
    page_path: window.location.pathname,
    non_interaction: true,
  });
}
