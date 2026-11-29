import Image from "next/image";
import Link from "next/link";
import MenuMovil from "@/components/publico/MenuMovil";

const navigation = [
  { label: "Inicio", href: "/" },
  { label: "Nosotros", href: "#nosotros" },
  { label: "Académico", href: "#areas" },
  { label: "Vida estudiantil", href: "#actualidad" },
  { label: "Vinculación", href: "#vinculacion" },
  { label: "Docentes", href: null },
  { label: "Contacto", href: null },
];

export default function EncabezadoPublico() {
  return (
    <header className="pub-header">
      <div className="pub-container pub-header-row">
        <Link className="pub-brand" href="/" aria-label="ICC · UNICAH, ir al inicio">
          <Image
            className="pub-brand-emblem"
            src="/img/publico/emblema-unicah.svg"
            alt=""
            width={64}
            height={64}
            loading="eager"
            unoptimized
          />
          <span className="pub-brand-text">
            <span className="pub-brand-faculty">ICC</span>
            <span className="pub-brand-university">UNICAH</span>
          </span>
        </Link>

        <nav className="pub-navigation" aria-label="Navegación principal">
          <ul className="pub-navigation-list">
            {navigation.map(({ label, href }) => (
              <li key={label}>
                {href ? (
                  <Link
                    className="pub-navigation-link"
                    href={href}
                    aria-current={href === "/" ? "page" : undefined}
                  >
                    {label}
                  </Link>
                ) : (
                  <button className="pub-navigation-link" type="button">
                    {label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="pub-header-actions">
          <button className="btn-amarillo pub-admissions" type="button">
            Admisiones
            <span className="pub-arrow" aria-hidden="true" />
          </button>
          <MenuMovil navigation={navigation} />
        </div>
      </div>
    </header>
  );
}
