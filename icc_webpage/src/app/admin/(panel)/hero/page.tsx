import { obtenerCifrasAdmin, obtenerFotoHeroAdmin, obtenerHeroAdmin } from "@/lib/data/admin";
import { supabaseConfigurado } from "@/lib/supabase/config";
import EditorHero from "./EditorHero";

export default async function AdminHeroPage() {
  const [hero, cifras, foto] = await Promise.all([
    obtenerHeroAdmin(),
    obtenerCifrasAdmin(),
    obtenerFotoHeroAdmin(),
  ]);

  return (
    <EditorHero
      heroInicial={hero}
      cifrasIniciales={cifras}
      fotoInicial={foto}
      supabaseActivo={supabaseConfigurado()}
    />
  );
}
