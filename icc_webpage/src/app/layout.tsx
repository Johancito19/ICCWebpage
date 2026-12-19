import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import RedirigirEnlaceAuth from "@/components/RedirigirEnlaceAuth";
import { conBase } from "@/lib/imagenes";
import { obtenerMetadataBase } from "@/lib/seo";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-raleway",
});

const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;

export const metadata: Metadata = {
  metadataBase: obtenerMetadataBase(),
  title: "Portal ICC · UNICAH",
  description: "Facultad de Ingeniería en Ciencias de la Computación · UNICAH",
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
    <html lang="es" className={raleway.variable}>
      <body>
        <RedirigirEnlaceAuth />
        {children}
      </body>
    </html>
  );
}