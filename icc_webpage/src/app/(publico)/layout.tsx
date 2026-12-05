import type { ReactNode } from "react";
import EncabezadoPublico from "@/components/publico/EncabezadoPublico";
import PieDePagina from "@/components/publico/PieDePagina";
import "@/styles/publico.css";
import "@/styles/publico-interiores.css";

export default function PublicoLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="pub-home">
      <EncabezadoPublico />
      <main>{children}</main>
      <PieDePagina />
    </div>
  );
}
