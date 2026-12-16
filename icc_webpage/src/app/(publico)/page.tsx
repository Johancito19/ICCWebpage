import AccesosRapidos from "@/components/publico/AccesosRapidos";
import ActualidadIcc from "@/components/publico/ActualidadIcc";
import GaleriaAreas from "@/components/publico/GaleriaAreas";
import HeroPublico from "@/components/publico/HeroPublico";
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

export const revalidate = 300;

export default async function HomePublico() {
  const [hero, indicadores, areas, actualidad, aliados, quienesSomos] = await Promise.all([
    obtenerHero(),
    obtenerIndicadores(),
    obtenerAreasHome(),
    obtenerActualidad(),
    obtenerAliados(),
    obtenerTextoSeccion("quienes_somos"),
  ]);

  return (
    <>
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
