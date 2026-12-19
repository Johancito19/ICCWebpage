import type { Metadata } from "next";
import AccesosRapidos from "@/components/publico/AccesosRapidos";
import ActualidadIcc from "@/components/publico/ActualidadIcc";
import GaleriaAreas from "@/components/publico/GaleriaAreas";
import HeroPublico from "@/components/publico/HeroPublico";
import JsonLd from "@/components/publico/JsonLd";
import PerspectivaIcc from "@/components/publico/PerspectivaIcc";
import QuienesSomos from "@/components/publico/QuienesSomos";
import Vinculacion from "@/components/publico/Vinculacion";
import VozEstudiantil from "@/components/publico/VozEstudiantil";
import {
  obtenerActualidad,
  obtenerAliados,
  obtenerAreasHome,
  obtenerHero,
  obtenerIndicadores,
  obtenerTextoSeccion,
} from "@/lib/data/publico";
import { esquemaActualidadHome } from "@/lib/jsonld";
import { construirMetadataPagina } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = construirMetadataPagina({
  tituloAbsoluto:
    "Ingeniería en Ciencias de la Computación (ICC) | UNICAH Honduras",
  descripcion:
    "Estudia Ingeniería en Ciencias de la Computación en la Universidad Católica de Honduras (UNICAH). Plan de estudios, laboratorios de software, IA, datos y redes.",
  ruta: "/",
  imagenOg: "/img/publico/hero-icc.webp",
  imagenAlt:
    "Estudiantes de Ingeniería en Ciencias de la Computación en laboratorio UNICAH",
  palabrasClave: [
    "Ingeniería en Ciencias de la Computación",
    "ICC UNICAH",
    "carrera de computación en Honduras",
    "Universidad Católica de Honduras",
    "ingeniería en sistemas y software UNICAH",
  ],
});

export default async function HomePublico() {
  const [hero, indicadores, areas, actualidad, aliados, quienesSomos] = await Promise.all([
    obtenerHero(),
    obtenerIndicadores(),
    obtenerAreasHome(),
    obtenerActualidad(),
    obtenerAliados(),
    obtenerTextoSeccion("quienes_somos"),
  ]);

  const jsonActualidad = esquemaActualidadHome(actualidad);

  return (
    <>
      {jsonActualidad && <JsonLd data={jsonActualidad} />}
      <HeroPublico hero={hero} />

      <AccesosRapidos />

      <QuienesSomos texto={quienesSomos} />

      <PerspectivaIcc items={indicadores} />

      <GaleriaAreas areas={areas} />

      <ActualidadIcc actualidad={actualidad} />

      <VozEstudiantil />

      <Vinculacion aliados={aliados} />
    </>
  );
}
