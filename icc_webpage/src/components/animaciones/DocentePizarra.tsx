"use client";

import { useState } from "react";

export default function DocentePizarra() {
  const [highlightAll, setHighlightAll] = useState(false);

  function triggerExplain() {
    setHighlightAll(true);
    window.setTimeout(() => setHighlightAll(false), 1600);
  }

  return (
    <div
      className={`duo-stage ${highlightAll ? "is-excited" : ""}`}
      onClick={triggerExplain}
      role="button"
      tabIndex={0}
      aria-label="Docente explicando algoritmos en pizarra: haz clic para iluminar el grafo"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerExplain();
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
        <ellipse cx="140" cy="214" rx="96" ry="10" fill="#001452" fillOpacity="0.12" />

        {/* Pizarra interactiva de algoritmos */}
        <g transform="translate(114, 34)">
          <rect x="0" y="0" width="140" height="114" rx="14" fill="#001452" />
          <rect x="8" y="8" width="124" height="98" rx="8" fill="#0A256E" />
          {/* Patas / soporte inferior de la pizarra */}
          <rect x="14" y="114" width="112" height="7" rx="3.5" fill="#FDB913" />

          {/* Aristas del árbol binario / grafo */}
          <line x1="70" y1="30" x2="40" y2="62" stroke="#6D94FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="70" y1="30" x2="100" y2="62" stroke="#6D94FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="62" x2="26" y2="88" stroke="#6D94FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="62" x2="54" y2="88" stroke="#6D94FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="100" y1="62" x2="112" y2="88" stroke="#6D94FF" strokeWidth="2.5" strokeLinecap="round" />

          {/* Nodos del grafo con pulso secuencial */}
          <circle className="duo-node-1" cx="70" cy="30" r="10" fill={highlightAll ? "#FDB913" : "#FFFFFF"} />
          <circle className="duo-node-2" cx="40" cy="62" r="8.5" fill={highlightAll ? "#FDB913" : "#DCE5F7"} />
          <circle className="duo-node-3" cx="100" cy="62" r="8.5" fill={highlightAll ? "#FDB913" : "#DCE5F7"} />
          <circle cx="26" cy="88" r="6" fill={highlightAll ? "#FDB913" : "#8FA8DB"} />
          <circle cx="54" cy="88" r="6" fill={highlightAll ? "#FDB913" : "#8FA8DB"} />
          <circle cx="112" cy="88" r="6" fill={highlightAll ? "#FDB913" : "#8FA8DB"} />
        </g>

        {/* Personaje docente */}
        <g className="duo-student-breathe">
          {/* Cuerpo con blazer azul marino y camisa blanca */}
          <path d="M36 206C36 164 56 144 86 144C116 144 134 164 134 206H36Z" fill="#001452" />
          {/* Solapa y corbata dorada */}
          <path d="M74 144L86 172L98 144H74Z" fill="#FFFFFF" />
          <path d="M83 150H89L91 174L86 180L81 174L83 150Z" fill="#FDB913" />

          {/* Cabeza del docente con birrete sutil */}
          <g className="duo-head-nod">
            <rect x="56" y="78" width="60" height="60" rx="28" fill="#EBB990" />
            {/* Cabello */}
            <path d="M56 102C56 84 69 75 86 75C103 75 116 84 116 102C106 94 94 92 78 93C68 94 61 97 56 102Z" fill="#001452" />
            {/* Birrete académico estilizado */}
            <path d="M46 74L86 58L126 74L86 88L46 74Z" fill="#002080" />
            <path d="M86 74L118 79V98" stroke="#FDB913" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="118" cy="101" r="3.5" fill="#FDB913" />

            {/* Gafas académicas */}
            <circle cx="74" cy="108" r="9" fill="#FFFFFF" fillOpacity="0.35" stroke="#001452" strokeWidth="2.6" />
            <circle cx="98" cy="108" r="9" fill="#FFFFFF" fillOpacity="0.35" stroke="#001452" strokeWidth="2.6" />
            <line x1="83" y1="108" x2="89" y2="108" stroke="#001452" strokeWidth="2.6" />

            {/* Ojos parpadeando */}
            <g className="duo-blink">
              <circle cx="74" cy="108" r="3" fill="#001452" />
              <circle cx="98" cy="108" r="3" fill="#001452" />
            </g>

            {/* Sonrisa cálida */}
            <path d="M80 123C84 127 89 127 93 123" stroke="#001452" strokeWidth="2.6" strokeLinecap="round" />
          </g>

          {/* Brazo señalando la pizarra con puntero */}
          <g className="duo-pointer-arm">
            <path d="M114 166L146 146" stroke="#002080" strokeWidth="14" strokeLinecap="round" />
            <circle cx="148" cy="145" r="8" fill="#EBB990" />
            <line x1="152" y1="142" x2="178" y2="112" stroke="#FDB913" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}
