import { indicadoresIcc } from "@/data/publico";

type IndicadorItem = {
  nombre: string;
  valor: string;
};

type PerspectivaIccProps = {
  items?: ReadonlyArray<IndicadorItem>;
};

export default function PerspectivaIcc({ items = indicadoresIcc }: PerspectivaIccProps) {
  return (
    <section className="pub-section pub-section--dark pub-perspective" aria-labelledby="cifras">
      <div className="pub-container">
        <h2 className="pub-eyebrow" id="cifras">ICC en perspectiva</h2>
        <dl className="pub-perspective-grid">
          {items.map(({ nombre, valor }) => (
            <div className="pub-perspective-item" key={nombre}>
              <dt>{nombre}</dt>
              <dd className="pub-perspective-value">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
