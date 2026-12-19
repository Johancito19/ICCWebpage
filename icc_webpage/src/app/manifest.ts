import type { MetadataRoute } from "next";
import { conBase } from "@/lib/imagenes";
import { SITIO_SEO } from "@/lib/seo";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITIO_SEO.nombreFacultad} · ${SITIO_SEO.siglasUniversidad}`,
    short_name: SITIO_SEO.nombreCorto,
    description:
      "Portal oficial de la Facultad de Ingeniería en Ciencias de la Computación de la Universidad Católica de Honduras (UNICAH).",
    start_url: conBase("/"),
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#001452",
    lang: SITIO_SEO.idioma,
    icons: [
      {
        src: conBase("/img/publico/emblema-unicah.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: conBase("/img/shared/logo-unicah.png"),
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: conBase("/img/shared/logo-icc.png"),
        sizes: "500x500",
        type: "image/png",
      },
    ],
  };
}
