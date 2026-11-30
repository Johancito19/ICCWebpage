import AccesosRapidos from "@/components/publico/AccesosRapidos";
import ActualidadIcc from "@/components/publico/ActualidadIcc";
import GaleriaAreas from "@/components/publico/GaleriaAreas";
import HeroPublico from "@/components/publico/HeroPublico";
import PerspectivaIcc from "@/components/publico/PerspectivaIcc";
import QuienesSomos from "@/components/publico/QuienesSomos";
import Vinculacion from "@/components/publico/Vinculacion";
import VozEstudiantil from "@/components/publico/VozEstudiantil";

export default function HomePublico() {
  return (
    <>
      <HeroPublico />

      <AccesosRapidos />

      <QuienesSomos />

      <PerspectivaIcc />

      <GaleriaAreas />

      <ActualidadIcc />

      <VozEstudiantil />

      <Vinculacion />
    </>
  );
}
