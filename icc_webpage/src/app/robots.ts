import type { MetadataRoute } from "next";
import { obtenerUrlBase } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  const prefijo = basePath || "";

  return {
    rules: [
      {
        userAgent: "*",
        allow: `${prefijo}/`,
        disallow: [
          `${prefijo}/admin/`,
          `${prefijo}/admin`,
          `${prefijo}/animaciones/`,
          `${prefijo}/animaciones`,
        ],
      },
    ],
    sitemap: `${obtenerUrlBase()}/sitemap.xml`,
  };
}
