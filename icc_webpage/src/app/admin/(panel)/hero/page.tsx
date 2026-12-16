import {
  obtenerCifrasAdmin,
  obtenerFotoHeroAdmin,
  obtenerHeroAdmin,
  obtenerTextoSeccionAdmin,
} from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import EditorHero from "./EditorHero";

export default async function AdminHeroPage() {
  const [hero, cifras, foto, quienesSomos] = await Promise.all([
    obtenerHeroAdmin(),
    obtenerCifrasAdmin(),
    obtenerFotoHeroAdmin(),
    obtenerTextoSeccionAdmin("quienes_somos"),
  ]);

  return (
    <EditorHero
      heroInicial={hero}
      cifrasIniciales={cifras}
      fotoInicial={foto}
      quienesInicial={quienesSomos}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
