"use client";

import { useState } from "react";

export default function EscenaDatosRedes() {
  const [pulse, setPulse] = useState(false);

  function trigger() {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 1400);
  }

  return (
    <div
      className={`dl-scene ${pulse ? "is-celebrating" : ""}`}
      onClick={trigger}
      role="button"
      tabIndex={0}
      aria-label="Escena isométrica de ciencia de datos y mentoría: haz clic para actualizar gráficas"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      }}
    >
      <svg
        className="dl-svg"
        viewBox="0 0 540 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sombra en el fondo blanco */}
        <ellipse cx="270" cy="384" rx="176" ry="26" fill="#001452" fillOpacity="0.07" />

        {/* TABLET ISOMÉTRICA 3D DE CIENCIA DE DATOS Y REDES */}
        <g className="dl-platform-float">
          {/* Extrusión 3D azul marino */}
          <path
            d="M110 278L276 196C286 191 298 191 308 196L448 266C458 271 462 282 460 292V304C460 312 454 319 446 323L280 405C270 410 258 410 248 405L108 335C99 330 94 322 94 313V301C94 291 100 283 110 278Z"
            fill="#001452"
          />
          {/* Borde superior celeste/azul ICC */}
          <path
            d="M110 264L276 182C286 177 298 177 308 182L448 252C461 258 461 276 448 283L282 365C272 370 260 370 250 365L110 295C97 289 97 271 110 264Z"
            fill="#3B63D6"
          />
          {/* Lienzo blanco interior */}
          <path
            d="M128 268L278 194C285 191 293 191 300 194L430 259C438 263 438 274 430 278L280 352C273 355 265 355 258 352L128 287C120 283 120 272 128 268Z"
            fill="#FFFFFF"
          />

          {/* Gráfica de ondas / señal sobre el plano isométrico */}
          <path
            className="dl-wave-line"
            d="M174 282C198 268 206 292 230 278C254 264 264 240 288 254C312 268 326 238 356 248"
            stroke="#002080"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Barras 3D verticales emergiendo del tablero isométrico */}
          <g className="dl-chart-bar-1">
            <rect x="218" y="210" width="24" height="72" rx="8" fill="#DCE5F7" />
            <rect x="218" y="210" width="12" height="72" rx="6" fill="#6D94FF" />
          </g>
          <g className="dl-chart-bar-2">
            <rect x="256" y="176" width="24" height="106" rx="8" fill="#001452" />
            <rect x="256" y="176" width="12" height="106" rx="6" fill="#002080" />
          </g>
          <g className="dl-chart-bar-3">
            <rect x="294" y="148" width="24" height="134" rx="8" fill="#D99400" />
            <rect x="294" y="148" width="12" height="134" rx="6" fill="#FDB913" />
          </g>
        </g>

        {/* Grafo de red flotando arriba del tablero */}
        <g className="dl-coin-float-1">
          <line x1="230" y1="92" x2="286" y2="66" stroke="#B7C8EA" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="286" y1="66" x2="342" y2="96" stroke="#B7C8EA" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="230" cy="92" r="12" fill="#3B63D6" />
          <circle cx="286" cy="66" r="16" fill="#FDB913" />
          <circle cx="286" cy="66" r="6" fill="#FFFFFF" />
          <circle cx="342" cy="96" r="12" fill="#002080" />
        </g>

        {/* PERSONAJE IZQUIERDO: Docente mentor (lineless, blazer azul marino y corbata dorada) */}
        <g className="dl-char-bob">
          <rect x="92" y="248" width="22" height="58" rx="11" fill="#001452" />
          <rect x="122" y="248" width="22" height="58" rx="11" fill="#001452" />
          <ellipse cx="102" cy="306" rx="16" ry="9" fill="#002080" />
          <ellipse cx="134" cy="306" rx="16" ry="9" fill="#002080" />

          {/* Blazer azul marino */}
          <rect x="82" y="176" width="76" height="86" rx="30" fill="#001452" />
          <path d="M108 176L120 212L132 176H108Z" fill="#FFFFFF" />
          <path d="M117 184H123L126 214L120 222L114 214L117 184Z" fill="#FDB913" />

          {/* Brazo señalando las gráficas */}
          <g className="dl-arm-wave">
            <path d="M150 200L188 182" stroke="#002080" strokeWidth="18" strokeLinecap="round" />
            <circle cx="192" cy="180" r="10" fill="#E8B68E" />
          </g>

          {/* Cabeza con birrete geométrico lineless */}
          <g className="dl-head-tilt">
            <circle cx="120" cy="138" r="32" fill="#E8B68E" />
            <path d="M88 134C88 112 102 102 120 102C138 102 152 112 152 134C140 124 114 122 88 134Z" fill="#001452" />
            {/* Birrete */}
            <path d="M80 104L120 86L160 104L120 120L80 104Z" fill="#002080" />
            <path d="M120 104L152 110V130" stroke="#FDB913" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="152" cy="133" r="4.5" fill="#FDB913" />
            {/* Ojos */}
            <g className="dl-blink">
              <circle cx="110" cy="140" r="4.5" fill="#001452" />
              <circle cx="131" cy="140" r="4.5" fill="#001452" />
            </g>
            <path d="M114 154C118 159 124 159 128 154" stroke="#001452" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* PERSONAJE DERECHO: Estudiante observando y celebrando el modelo de datos */}
        <g className="dl-walker-bob">
          <rect x="392" y="256" width="22" height="58" rx="11" fill="#001452" />
          <rect x="422" y="256" width="22" height="58" rx="11" fill="#001452" />
          <ellipse cx="402" cy="314" rx="16" ry="9" fill="#FDB913" />
          <ellipse cx="434" cy="314" rx="16" ry="9" fill="#FDB913" />

          {/* Suéter azul ICC */}
          <rect x="382" y="186" width="74" height="82" rx="30" fill="#002080" />
          <path d="M420 186H426C442 186 456 200 456 216V242C456 256 444 268 430 268H420V186Z" fill="#001763" />

          {/* Brazo sosteniendo un nodo/esfera luminosa dorada */}
          <path d="M388 212L356 196" stroke="#002080" strokeWidth="18" strokeLinecap="round" />
          <circle cx="352" cy="194" r="10" fill="#F6C8A0" />
          <g className="dl-coin-float-2">
            <circle cx="348" cy="166" r="15" fill="#FDB913" />
            <circle cx="344" cy="162" r="4.5" fill="#FFFFFF" fillOpacity="0.8" />
          </g>

          {/* Cabeza */}
          <g className="dl-head-tilt-alt">
            <circle cx="418" cy="146" r="32" fill="#F6C8A0" />
            <path d="M386 146C386 122 400 110 418 110C436 110 450 122 450 146C438 134 410 132 386 146Z" fill="#001452" />
            <g className="dl-blink">
              <circle cx="408" cy="148" r="4.5" fill="#001452" />
              <circle cx="428" cy="148" r="4.5" fill="#001452" />
            </g>
            <path d="M411 162C415 168 422 168 426 162Z" fill="#001452" />
          </g>
        </g>

        {/* Destellos */}
        <g className="dl-sparks">
          <path d="M188 76L191 86L201 89L191 92L188 102L185 92L175 89L185 86L188 76Z" fill="#FDB913" />
          <circle cx="392" cy="78" r="5.5" fill="#10B981" />
        </g>
      </svg>
    </div>
  );
}
