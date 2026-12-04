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
} from "@/lib/data/publico";

// Respaldo: la página se regenera como máximo cada 5 minutos. Los cambios
// hechos desde el panel la regeneran de inmediato (revalidatePath).
export const revalidate = 300;

export default async function HomePublico() {
  const [hero, indicadores, areas, actualidad, aliados] = await Promise.all([
    obtenerHero(),
    obtenerIndicadores(),
    obtenerAreasHome(),
    obtenerActualidad(),
    obtenerAliados(),
  ]);

  return (
    <>
      <HeroPublico hero={hero} />

      <AccesosRapidos />

      <QuienesSomos />

      <PerspectivaIcc items={indicadores} />

      <GaleriaAreas areas={areas} />

      <ActualidadIcc actualidad={actualidad} />

      <VozEstudiantil />

      <Vinculacion aliados={aliados} />
    </>
  );
}
