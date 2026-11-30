export default function Vinculacion() {
  return (
    <section className="pub-container pub-partnership" id="vinculacion" aria-label="Aliados de vinculación">
      <div className="pub-partnership-allies">
        <div className="pub-partnership-logos" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => <span key={index}>Logo</span>)}
        </div>
      </div>
    </section>
  );
}
