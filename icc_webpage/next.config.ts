import type { NextConfig } from "next";

const esGithubPages = process.env.GITHUB_PAGES === "true";
const esProduccion = process.env.NODE_ENV === "production";
const basePath = esGithubPages ? "/ICCWebpage" : "";

function construirCsp(): string {
  const origenesSupabase = ["https://*.supabase.co"];
  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (urlSupabase) {
    try {
      const { origin } = new URL(urlSupabase);
      if (!origenesSupabase.includes(origin)) origenesSupabase.push(origin);
    } catch {
      // URL inválida ignorada; se mantiene el comodín seguro de Supabase.
    }
  }

  const supabaseStr = origenesSupabase.join(" ");
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(esProduccion ? [] : ["'unsafe-eval'"]),
    "https://www.googletagmanager.com",
  ].join(" ");

  const directivas = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src 'self' data: blob: ${supabaseStr} https://www.google-analytics.com https://www.googletagmanager.com`,
    `connect-src 'self' ${supabaseStr} wss://*.supabase.co https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`,
    "media-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(esProduccion ? ["upgrade-insecure-requests"] : []),
  ];

  return directivas.join("; ");
}

const cabecerasSeguridad = [
  { key: "Content-Security-Policy", value: construirCsp() },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  ...(esProduccion
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(esGithubPages
    ? {
        output: "export",
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: cabecerasSeguridad,
            },
            {
              source: "/admin/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "no-store, no-cache, must-revalidate, private",
                },
                { key: "Pragma", value: "no-cache" },
                { key: "X-Robots-Tag", value: "noindex, nofollow" },
                { key: "Referrer-Policy", value: "no-referrer" },
              ],
            },
          ];
        },
      }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
