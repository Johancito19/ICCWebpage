"use client";

import { useState } from "react";

export default function EscenaCodigoIsometrica() {
  const [celebrate, setCelebrate] = useState(false);

  function trigger() {
    setCelebrate(true);
    window.setTimeout(() => setCelebrate(false), 1400);
  }

  return (
    <div
      className={`dl-scene ${celebrate ? "is-celebrating" : ""}`}
      onClick={trigger}
      role="button"
      tabIndex={0}
      aria-label="Escena isométrica de desarrollo de software: haz clic para celebrar"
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
        {/* Sombra suave en el piso blanco */}
        <ellipse cx="286" cy="382" rx="164" ry="26" fill="#001452" fillOpacity="0.07" />

        {/* Plataforma / Tablet isométrica 3D gruesa con bisel dorado UNICAH */}
        <g className="dl-platform-float">
          {/* Extrusión 3D inferior (bisel grueso dorado oscuro) */}
          <path
            d="M116 266L288 180C298 175 310 175 320 180L456 248C466 253 470 264 468 274L468 286C468 294 462 301 454 305L282 391C272 396 260 396 250 391L114 323C105 318 100 310 100 301V289C100 279 106 271 116 266Z"
            fill="#D99400"
          />
          {/* Borde superior dorado brillante */}
          <path
            d="M116 252L288 166C298 161 310 161 320 166L456 234C469 240 469 258 456 265L284 351C274 356 262 356 252 351L116 283C103 277 103 259 116 252Z"
            fill="#FDB913"
          />
          {/* Superficie blanca interior de la pantalla */}
          <path
            d="M134 256L290 178C297 175 305 175 312 178L438 241C446 245 446 256 438 260L282 338C275 341 267 341 260 338L134 275C126 271 126 260 134 256Z"
            fill="#FFFFFF"
          />

          {/* Ventana de editor de código en perspectiva isométrica */}
          <path
            d="M170 258L296 195L402 248L276 311L170 258Z"
            fill="#001452"
          />
          {/* Líneas de código isométricas que se escriben */}
          <g className="dl-code-bar-1">
            <path d="M206 254L254 230L264 235L216 259L206 254Z" fill="#FDB913" />
          </g>
          <g className="dl-code-bar-2">
            <path d="M226 264L300 227L310 232L236 269L226 264Z" fill="#6D94FF" />
          </g>
          <g className="dl-code-bar-3">
            <path d="M246 274L324 235L334 240L256 279L246 274Z" fill="#FFFFFF" fillOpacity="0.85" />
          </g>
          <g className="dl-code-bar-4">
            <path d="M266 284L312 261L322 266L276 289L266 284Z" fill="#10B981" />
          </g>

          {/* Barra de progreso inferior sobre el lienzo blanco */}
          <path d="M254 322L368 265L378 270L264 327L254 322Z" fill="#E5EBF7" />
          <path className="dl-iso-progress" d="M254 322L340 279L350 284L264 327L254 322Z" fill="#002080" />
        </g>

        {/* Fichas 3D flotantes de sintaxis y éxito sobre el escenario */}
        <g className="dl-coin-float-1">
          <rect x="330" y="96" width="64" height="44" rx="14" fill="#001452" />
          <rect x="330" y="88" width="64" height="44" rx="14" fill="#002080" />
          <text x="362" y="116" textAnchor="middle" fill="#FDB913" fontSize="18" fontWeight="700" fontFamily="monospace">
            {"</>"}
          </text>
        </g>

        <g className="dl-coin-float-2">
          <circle cx="424" cy="176" r="24" fill="#D99400" />
          <circle cx="424" cy="170" r="24" fill="#FDB913" />
          <path d="M414 170L421 177L435 163" stroke="#001452" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Destellos geométricos al celebrar */}
        <g className="dl-sparks">
          <path d="M290 64L294 76L306 80L294 84L290 96L286 84L274 80L286 76L290 64Z" fill="#FDB913" />
          <circle cx="246" cy="108" r="5" fill="#4C7BF4" />
          <circle cx="446" cy="126" r="6" fill="#10B981" />
        </g>

        {/* Personaje estudiante lineless (sin contornos negros) estilo Duolingo */}
        <g className="dl-char-bob">
          {/* Piernas y zapatos */}
          <rect x="130" y="256" width="24" height="58" rx="12" fill="#001452" />
          <rect x="164" y="256" width="24" height="58" rx="12" fill="#001452" />
          <ellipse cx="140" cy="316" rx="18" ry="10" fill="#FDB913" />
          <ellipse cx="178" cy="316" rx="18" ry="10" fill="#FDB913" />

          {/* Torso (hoodie azul ICC con sombra en 2 tonos) */}
          <path d="M114 218C114 184 134 168 160 168C186 168 206 184 206 218V264C206 272 200 278 192 278H128C120 278 114 272 114 264V218Z" fill="#002080" />
          {/* Sombra lateral derecha del hoodie */}
          <path d="M168 170C190 174 206 190 206 218V264C206 272 200 278 192 278H166V170H168Z" fill="#001763" />
          {/* Bolsillo frontal y cordones dorados */}
          <rect x="134" y="232" width="52" height="24" rx="10" fill="#001452" fillOpacity="0.4" />
          <rect x="148" y="182" width="4" height="22" rx="2" fill="#FDB913" />
          <rect x="166" y="182" width="4" height="22" rx="2" fill="#FDB913" />

          {/* Brazo izquierdo */}
          <path d="M116 196C98 206 94 226 102 246" stroke="#002080" strokeWidth="22" strokeLinecap="round" />
          <circle cx="104" cy="248" r="11" fill="#F6C8A0" />

          {/* Brazo derecho animado señalando la pantalla */}
          <g className="dl-arm-wave">
            <path d="M196 196C218 188 232 174 242 158" stroke="#001763" strokeWidth="22" strokeLinecap="round" />
            <circle cx="244" cy="154" r="11" fill="#F6C8A0" />
          </g>

          {/* Cabeza expresiva lineless */}
          <g className="dl-head-tilt">
            {/* Cabello base */}
            <path d="M114 126C114 90 134 74 160 74C186 74 206 90 206 126V140H114V126Z" fill="#001452" />
            {/* Copete curvo */}
            <ellipse cx="144" cy="82" rx="24" ry="14" fill="#001452" />
            {/* Orejas */}
            <circle cx="118" cy="134" r="10" fill="#E8B287" />
            <circle cx="202" cy="134" r="10" fill="#E8B287" />
            {/* Rostro redondeado */}
            <rect x="120" y="96" width="80" height="76" rx="36" fill="#F6C8A0" />
            {/* Sombra suave bajo el cabello */}
            <path d="M120 124C120 102 136 92 160 92C184 92 200 102 200 124C186 114 166 110 146 113C134 115 126 119 120 124Z" fill="#001452" />

            {/* Lentes sin contorno negro, en celeste translúcido */}
            <rect x="129" y="124" width="26" height="21" rx="8" fill="#FFFFFF" fillOpacity="0.65" />
            <rect x="165" y="124" width="26" height="21" rx="8" fill="#FFFFFF" fillOpacity="0.65" />
            <rect x="155" y="132" width="10" height="4" rx="2" fill="#002080" />

            {/* Ojos con parpadeo */}
            <g className="dl-blink">
              {celebrate ? (
                <>
                  <path d="M137 136C140 130 146 130 149 136" stroke="#001452" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M173 136C176 130 182 130 185 136" stroke="#001452" strokeWidth="3.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="143" cy="135" r="5" fill="#001452" />
                  <circle cx="145" cy="133" r="1.8" fill="#FFFFFF" />
                  <circle cx="179" cy="135" r="5" fill="#001452" />
                  <circle cx="181" cy="133" r="1.8" fill="#FFFFFF" />
                </>
              )}
            </g>

            {/* Mejillas suaves */}
            <ellipse cx="132" cy="149" rx="6" ry="3.5" fill="#F29B7E" fillOpacity="0.55" />
            <ellipse cx="188" cy="149" rx="6" ry="3.5" fill="#F29B7E" fillOpacity="0.55" />

            {/* Sonrisa alegre */}
            <path d="M148 151C154 161 168 161 174 151Z" fill="#001452" />
            <path d="M153 156C157 159 165 159 169 156" fill="#F29B7E" />
          </g>
        </g>
      </svg>
    </div>
  );
}
