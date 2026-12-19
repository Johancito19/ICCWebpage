import type { Metadata, Viewport } from "next";
import { Raleway } from "next/font/google";
import RedirigirEnlaceAuth from "@/components/RedirigirEnlaceAuth";
import { conBase } from "@/lib/imagenes";
import { obtenerMetadataBase, SITIO_SEO, urlAbsoluta } from "@/lib/seo";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-raleway",
});

const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;

export const viewport: Viewport = {
  themeColor: "#001452",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: obtenerMetadataBase(),
  title: {
    default:
      "Ingeniería en Ciencias de la Computación (ICC) | UNICAH Honduras",
    template: "%s | ICC · UNICAH",
  },
  description:
    "Estudia Ingeniería en Ciencias de la Computación en la Universidad Católica de Honduras (UNICAH). Plan de estudios, laboratorios de software, IA, datos y redes.",
  applicationName: SITIO_SEO.nombreCorto,
  authors: [{ name: `${SITIO_SEO.nombreFacultad} · ${SITIO_SEO.universidad}` }],
  creator: SITIO_SEO.nombreFacultad,
  publisher: SITIO_SEO.universidad,
  category: "education",
  keywords: [
    "Ingeniería en Ciencias de la Computación",
    "ICC UNICAH",
    "UNICAH",
    "Universidad Católica de Honduras",
    "estudiar sistemas en Honduras",
    "ingeniería de software Honduras",
    "ciencia de datos e inteligencia artificial",
    "redes y telecomunicaciones",
    "plan de estudios computación UNICAH",
  ],
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: SITIO_SEO.locale,
    siteName: `${SITIO_SEO.nombreFacultad} · ${SITIO_SEO.siglasUniversidad}`,
    url: urlAbsoluta("/"),
    title: "Ingeniería en Ciencias de la Computación (ICC) | UNICAH Honduras",
    description:
      "Estudia Ingeniería en Ciencias de la Computación en la Universidad Católica de Honduras (UNICAH). Plan de estudios, laboratorios de software, IA, datos y redes.",
    images: [
      {
        url: urlAbsoluta("/img/publico/hero-icc.webp"),
        width: 1440,
        height: 800,
        alt: "Estudiantes de Ingeniería en Ciencias de la Computación en laboratorio UNICAH",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ingeniería en Ciencias de la Computación (ICC) | UNICAH Honduras",
    description:
      "Estudia Ingeniería en Ciencias de la Computación en la Universidad Católica de Honduras (UNICAH). Plan de estudios, laboratorios de software, IA, datos y redes.",
    images: [urlAbsoluta("/img/publico/hero-icc.webp")],
  },
  icons: {
    icon: [
      { url: conBase("/img/publico/emblema-unicah.svg"), type: "image/svg+xml" },
      { url: conBase("/img/shared/logo-unicah.png"), sizes: "256x256", type: "image/png" },
    ],
    apple: [
      { url: conBase("/img/shared/logo-icc.png"), sizes: "500x500", type: "image/png" },
    ],
  },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-HN" className={raleway.variable}>
      <body>
        <RedirigirEnlaceAuth />
        {children}
      </body>
    </html>
  );
}