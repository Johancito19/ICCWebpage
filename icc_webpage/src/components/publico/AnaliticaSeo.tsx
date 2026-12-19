"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect, useRef } from "react";
import {
  esEventoConversionSeo,
  GA_MEASUREMENT_ID,
  registrarEventoSeo,
  registrarVistaPagina,
  registrarWebVital,
} from "@/lib/analitica";

export default function AnaliticaSeo() {
  const pathname = usePathname();
  const montajeInicial = useRef(true);

  useReportWebVitals((metrica) => {
    registrarWebVital(metrica);
  });

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    if (montajeInicial.current) {
      montajeInicial.current = false;
      return;
    }

    const query = window.location.search;
    const rutaCompleta = query ? `${pathname}${query}` : pathname;
    registrarVistaPagina(rutaCompleta);
  }, [pathname]);

  useEffect(() => {
    function manejarClicDelegado(event: MouseEvent) {
      const origen = event.target;
      if (!(origen instanceof Element)) return;

      const elemento = origen.closest<HTMLElement>("[data-seo-evento]");
      if (!elemento) return;

      const nombreEvento = elemento.dataset.seoEvento;
      if (!esEventoConversionSeo(nombreEvento)) return;

      registrarEventoSeo(nombreEvento, {
        ubicacion: elemento.dataset.seoUbicacion,
        etiqueta:
          elemento.dataset.seoEtiqueta ||
          elemento.textContent?.trim().slice(0, 80) ||
          undefined,
        destino:
          elemento instanceof HTMLAnchorElement
            ? elemento.getAttribute("href") ?? undefined
            : undefined,
      });
    }

    document.addEventListener("click", manejarClicDelegado, { passive: true });
    return () => {
      document.removeEventListener("click", manejarClicDelegado);
    };
  }, []);

  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <>
      <Script
        id="ga4-script"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
          GA_MEASUREMENT_ID
        )}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function gtag(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, {
            anonymize_ip: true
          });
        `}
      </Script>
    </>
  );
}
