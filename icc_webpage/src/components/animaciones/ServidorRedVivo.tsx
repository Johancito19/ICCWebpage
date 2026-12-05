"use client";

import { useState } from "react";

export default function ServidorRedVivo() {
  const [boost, setBoost] = useState(false);

  function triggerPulse() {
    setBoost(true);
    window.setTimeout(() => setBoost(false), 1200);
  }

  return (
    <div
      className={`duo-stage ${boost ? "is-excited" : ""}`}
      onClick={triggerPulse}
      role="button"
      tabIndex={0}
      aria-label="Hub de red vivo ICC: haz clic para enviar un pulso de datos"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerPulse();
        }
      }}
    >
      <svg
        className="duo-svg"
        viewBox="0 0 280 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sombra */}
        <ellipse className="duo-shadow" cx="140" cy="212" rx="64" ry="9" fill="#001452" fillOpacity="0.14" />

        {/* Líneas de conexión hacia los nodos satélites */}
        <path d="M90 128H46V74" stroke="#B7C8EA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M190 128H234V84" stroke="#B7C8EA" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Pulsos dorados viajando por la red */}
        <circle className="duo-packet-left" cx="90" cy="128" r="5" fill="#FDB913" />
        <circle className="duo-packet-right" cx="190" cy="128" r="5" fill="#FDB913" />

        {/* Nodo satélite izquierdo (Nube) */}
        <g className="duo-float-slow" transform="translate(22, 42)">
          <rect x="0" y="0" width="48" height="36" rx="12" fill="#DCE5F7" stroke="#002080" strokeWidth="2.6" />
          <path d="M16 23H33C35.8 23 38 20.8 38 18C38 15.5 36.2 13.4 33.8 13.1C33 9.6 29.9 7 26.2 7C22.2 7 19 10 18.6 13.9C15.9 14.3 14 16.5 14 19.1C14 21.3 15 23 16 23Z" fill="#002080" />
        </g>

        {/* Nodo satélite derecho (Base de datos) */}
        <g className="duo-float-alt" transform="translate(210, 52)">
          <rect x="0" y="0" width="48" height="36" rx="12" fill="#DCE5F7" stroke="#002080" strokeWidth="2.6" />
          <ellipse cx="24" cy="12" rx="11" ry="4" fill="#002080" />
          <path d="M13 12V24C13 26.2 17.9 28 24 28C30.1 28 35 26.2 35 24V12" stroke="#002080" strokeWidth="2.6" />
          <path d="M13 18C13 20.2 17.9 22 24 22C30.1 22 35 20.2 35 18" stroke="#FDB913" strokeWidth="2.4" />
        </g>

        {/* Cuerpo principal del servidor vivo */}
        <g className="duo-body-bounce">
          {/* Antena elástica superior */}
          <g className="duo-antenna-wiggle">
            <line x1="140" y1="64" x2="140" y2="38" stroke="#001452" strokeWidth="4" strokeLinecap="round" />
            <circle cx="140" cy="34" r="8" fill="#FDB913" />
            <circle cx="140" cy="34" r="14" stroke="#FDB913" strokeWidth="2" className="duo-ring-ping" />
          </g>

          {/* Torre del servidor */}
          <rect x="88" y="64" width="104" height="128" rx="22" fill="#002080" />
          <path d="M88 164H192V170C192 182.15 182.15 192 170 192H110C97.85 192 88 182.15 88 170V164Z" fill="#001452" />

          {/* Visor / cara superior */}
          <rect x="102" y="80" width="76" height="44" rx="12" fill="#001452" />
          <g className="duo-blink">
            <circle cx="124" cy="100" r="6" fill="#FFFFFF" />
            <circle cx="125" cy="100" r="2.8" fill="#001452" />
            <circle cx="156" cy="100" r="6" fill="#FFFFFF" />
            <circle cx="157" cy="100" r="2.8" fill="#001452" />
          </g>
          <path d="M134 111C137 115 143 115 146 111" stroke="#FDB913" strokeWidth="3" strokeLinecap="round" />

          {/* Módulos de rack con LEDs en secuencia */}
          <rect x="102" y="134" width="76" height="16" rx="6" fill="#001452" />
          <circle className="duo-led-1" cx="114" cy="142" r="3" fill="#FDB913" />
          <circle className="duo-led-2" cx="126" cy="142" r="3" fill="#10B981" />
          <rect x="140" y="139.5" width="28" height="5" rx="2.5" fill="#6D94FF" fillOpacity="0.6" />

          <rect x="102" y="156" width="76" height="16" rx="6" fill="#001452" />
          <circle className="duo-led-3" cx="114" cy="164" r="3" fill="#10B981" />
          <circle className="duo-led-1" cx="126" cy="164" r="3" fill="#FDB913" />
          <rect x="140" y="161.5" width="22" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.4" />
        </g>
      </svg>
    </div>
  );
}
