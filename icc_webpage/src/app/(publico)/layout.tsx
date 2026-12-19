import type { ReactNode } from "react";
import EncabezadoPublico from "@/components/publico/EncabezadoPublico";
import JsonLd from "@/components/publico/JsonLd";
import PieDePagina from "@/components/publico/PieDePagina";
import { esquemaGlobalSitio } from "@/lib/jsonld";
import "@/styles/publico.css";
import "@/styles/publico-interiores.css";

export default function PublicoLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="pub-home">
      <JsonLd data={esquemaGlobalSitio()} />
      <EncabezadoPublico />
      <main>{children}</main>
      <PieDePagina />
    </div>
  );
}
