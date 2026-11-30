"use client";

import { useState } from "react";

export default function EstudianteProgramando() {
  const [eureka, setEureka] = useState(false);

  function triggerEureka() {
    setEureka(true);
    window.setTimeout(() => setEureka(false), 1600);
  }

  return (
    <div
      className={`duo-stage ${eureka ? "is-excited" : ""}`}
      onClick={triggerEureka}
      role="button"
      tabIndex={0}
      aria-label="Estudiante ICC programando: haz clic para encender una idea"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerEureka();
        }
      }}
    >
      <svg
        className="duo-svg"
        viewBox="0 0 280 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sombra del escritorio */}
        <ellipse cx="140" cy="212" rx="92" ry="10" fill="#001452" fillOpacity="0.12" />

        {/* Bombilla de idea dorada sobre el estudiante */}
        <g className="duo-bulb-float">
          <g className="duo-bulb-rays" stroke="#FDB913" strokeWidth="2.8" strokeLinecap="round">
            <line x1="208" y1="24" x2="208" y2="14" />
            <line x1="227" y1="32" x2="234" y2="25" />
            <line x1="189" y1="32" x2="182" y2="25" />
            <line x1="234" y1="50" x2="244" y2="50" />
          </g>
          <circle cx="208" cy="48" r="16" fill="#FDB913" />
          <path d="M201 62H215V67C215 69.2 213.2 71 211 71H205C202.8 71 201 69.2 201 67V62Z" fill="#001452" />
          <path d="M203 48C203 44.5 205.5 42 208 42" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </g>

        {/* Taza de café con vapor animado */}
        <g transform="translate(26, 152)">
          <path className="duo-steam-1" d="M12 -4C10 -10 15 -14 13 -20" stroke="#94A8D0" strokeWidth="2.4" strokeLinecap="round" />
          <path className="duo-steam-2" d="M22 -2C20 -8 25 -12 23 -18" stroke="#94A8D0" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="4" y="4" width="28" height="28" rx="7" fill="#FFFFFF" stroke="#001452" strokeWidth="3" />
          <path d="M32 10H36C39.3 10 42 12.7 42 16C42 19.3 39.3 22 36 22H32" stroke="#001452" strokeWidth="3" strokeLinecap="round" />
          <rect x="9" y="14" width="18" height="5" rx="2.5" fill="#FDB913" />
        </g>

        {/* Personaje estudiante (cabeza, hoodie UNICAH y brazos) */}
        <g className="duo-student-breathe">
          {/* Torso / hoodie azul ICC */}
          <path d="M84 184C84 146 105 128 140 128C175 128 196 146 196 184H84Z" fill="#002080" />
          {/* Cuello de hoodie y cordones dorados */}
          <path d="M118 130C124 142 156 142 162 130" fill="#001452" />
          <line x1="130" y1="138" x2="128" y2="156" stroke="#FDB913" strokeWidth="3" strokeLinecap="round" />
          <line x1="150" y1="138" x2="152" y2="156" stroke="#FDB913" strokeWidth="3" strokeLinecap="round" />

          {/* Cabeza con cabeceo suave */}
          <g className="duo-head-nod">
            {/* Cabello posterior */}
            <path d="M98 84C98 54 116 40 140 40C164 40 182 54 182 84V96H98V84Z" fill="#001452" />
            {/* Orejas */}
            <circle cx="102" cy="92" r="8" fill="#F1C29B" />
            <circle cx="178" cy="92" r="8" fill="#F1C29B" />
            {/* Rostro redondeado estilo Duolingo */}
            <rect x="104" y="58" width="72" height="68" rx="32" fill="#F6CCA7" />
            {/* Flequillo geométrico */}
            <path d="M104 82C104 61 119 52 140 52C161 52 176 61 176 82C164 74 150 70 132 72C120 73 110 77 104 82Z" fill="#001452" />

            {/* Lentes modernos */}
            <rect x="112" y="83" width="23" height="18" rx="6" fill="#FFFFFF" fillOpacity="0.35" stroke="#001452" strokeWidth="3" />
            <rect x="145" y="83" width="23" height="18" rx="6" fill="#FFFFFF" fillOpacity="0.35" stroke="#001452" strokeWidth="3" />
            <line x1="135" y1="91" x2="145" y2="91" stroke="#001452" strokeWidth="3" />

            {/* Ojos con parpadeo */}
            <g className="duo-blink">
              {eureka ? (
                <>
                  <path d="M119 93C121 89 126 89 128 93" stroke="#001452" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M152 93C154 89 159 89 161 93" stroke="#001452" strokeWidth="2.8" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="123.5" cy="92" r="3.6" fill="#001452" />
                  <circle cx="156.5" cy="92" r="3.6" fill="#001452" />
                </>
              )}
            </g>

            {/* Sonrisa */}
            <path
              d={eureka ? "M132 108C136 116 144 116 148 108Z" : "M133 109C137 113 143 113 147 109"}
              fill={eureka ? "#001452" : "none"}
              stroke="#001452"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>

          {/* Manos tecleando alternadamente */}
          <circle className="duo-hand-left" cx="110" cy="176" r="10" fill="#F6CCA7" stroke="#001452" strokeWidth="2.5" />
          <circle className="duo-hand-right" cx="170" cy="176" r="10" fill="#F6CCA7" stroke="#001452" strokeWidth="2.5" />
        </g>

        {/* Laptop vista trasera frente al estudiante */}
        <g transform="translate(88, 134)">
          <rect x="6" y="8" width="92" height="54" rx="10" fill="#DCE5F7" stroke="#001452" strokeWidth="3" />
          {/* Emblema minimalista dorado en la tapa de la laptop */}
          <circle cx="52" cy="35" r="10" fill="#002080" />
          <circle cx="52" cy="35" r="4" fill="#FDB913" />
          {/* Base del teclado */}
          <rect x="-6" y="60" width="116" height="8" rx="4" fill="#001452" />
        </g>

        {/* Superficie del escritorio */}
        <rect x="44" y="198" width="192" height="10" rx="5" fill="#001452" />
      </svg>
    </div>
  );
}
