"use client";

import { useState } from "react";

export default function EscenaRutaAcademica() {
  const [boost, setBoost] = useState(false);

  function trigger() {
    setBoost(true);
    window.setTimeout(() => setBoost(false), 1400);
  }

  return (
    <div
      className={`dl-scene ${boost ? "is-celebrating" : ""}`}
      onClick={trigger}
      role="button"
      tabIndex={0}
      aria-label="Escena isométrica de ruta académica: haz clic para activar impulso"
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
        {/* Sombras suaves en el fondo blanco */}
        <ellipse cx="188" cy="376" rx="108" ry="22" fill="#001452" fillOpacity="0.07" />
        <ellipse cx="366" cy="390" rx="104" ry="20" fill="#001452" fillOpacity="0.07" />

        {/* TABLERO IZQUIERDO — Bisel 3D dorado UNICAH */}
        <g className="dl-board-left">
          {/* Extrusión 3D */}
          <path
            d="M66 320L154 196C162 184 176 179 190 183L288 211C302 215 309 229 304 242L242 362C236 374 222 380 208 376L80 348C66 344 58 331 66 320Z"
            fill="#D99400"
          />
          {/* Borde superior dorado */}
          <path
            d="M66 306L154 182C162 170 176 165 190 169L288 197C302 201 309 215 304 228L242 348C236 360 222 366 208 362L80 334C66 330 58 317 66 306Z"
            fill="#FDB913"
          />
          {/* Lienzo blanco interior */}
          <path
            d="M84 306L164 194C170 186 180 182 190 185L276 210C286 213 291 223 287 232L231 340C226 349 216 353 206 350L94 325C84 322 79 313 84 306Z"
            fill="#FFFFFF"
          />
          {/* Carriles suaves */}
          <path d="M126 324L204 194" stroke="#EEF2FA" strokeWidth="10" strokeLinecap="round" />
          <path d="M180 336L252 208" stroke="#EEF2FA" strokeWidth="10" strokeLinecap="round" />

          {/* Monedas/hitos 3D dorados a lo largo de la ruta */}
          <g className="dl-milestone-1">
            <ellipse cx="148" cy="306" rx="22" ry="13" fill="#D99400" />
            <ellipse cx="148" cy="300" rx="22" ry="13" fill="#FDB913" />
            <ellipse cx="148" cy="300" rx="13" ry="7" fill="#FFE082" />
          </g>
          <g className="dl-milestone-2">
            <ellipse cx="192" cy="244" rx="22" ry="13" fill="#D99400" />
            <ellipse cx="192" cy="238" rx="22" ry="13" fill="#FDB913" />
            <ellipse cx="192" cy="238" rx="13" ry="7" fill="#FFE082" />
          </g>
        </g>

        {/* TABLERO DERECHO — Bisel 3D azul ICC */}
        <g className="dl-board-right">
          {/* Extrusión 3D */}
          <path
            d="M272 252L394 218C408 214 422 222 428 235L478 346C484 359 477 374 463 378L334 408C320 412 306 404 301 391L258 278C253 266 260 255 272 252Z"
            fill="#001452"
          />
          {/* Borde superior azul ICC */}
          <path
            d="M272 238L394 204C408 200 422 208 428 221L478 332C484 345 477 360 463 364L334 394C320 398 306 390 301 377L258 264C253 252 260 241 272 238Z"
            fill="#002080"
          />
          {/* Lienzo blanco interior */}
          <path
            d="M286 248L390 219C400 216 410 222 414 232L458 329C462 339 457 349 447 352L338 378C328 381 318 375 314 365L276 268C273 259 277 251 286 248Z"
            fill="#FFFFFF"
          />
          {/* Hito 3D dorado */}
          <g className="dl-milestone-3">
            <ellipse cx="372" cy="316" rx="24" ry="14" fill="#D99400" />
            <ellipse cx="372" cy="310" rx="24" ry="14" fill="#FDB913" />
            <ellipse cx="372" cy="310" rx="14" ry="8" fill="#FFE082" />
          </g>
          {/* Hito completado celeste */}
          <ellipse cx="332" cy="264" rx="16" ry="9" fill="#DCE5F7" />
        </g>

        {/* Nubes de velocidad detrás del estudiante izquierdo */}
        <g className="dl-puff-group">
          <circle cx="242" cy="144" r="18" fill="#E5EBF7" />
          <circle cx="262" cy="156" r="14" fill="#EEF2FA" />
          <circle cx="228" cy="156" r="11" fill="#DCE5F7" />
        </g>

        {/* PERSONAJE 1 (Izquierda): Estudiante dinámico avanzando rápido sobre la ruta dorada */}
        <g className="dl-runner-leap">
          {/* Piernas en zancada */}
          <path d="M172 222L148 258" stroke="#001452" strokeWidth="18" strokeLinecap="round" />
          <path d="M196 220L218 248" stroke="#001452" strokeWidth="18" strokeLinecap="round" />
          <ellipse cx="144" cy="262" rx="14" ry="8" fill="#002080" />
          <ellipse cx="222" cy="252" rx="14" ry="8" fill="#002080" />

          {/* Torso inclinado hacia adelante (chaqueta azul ICC) */}
          <rect x="156" y="160" width="58" height="66" rx="26" transform="rotate(-8 156 160)" fill="#002080" />
          <rect x="176" y="166" width="16" height="54" rx="8" transform="rotate(-8 176 166)" fill="#FDB913" />

          {/* Brazos dinámicos */}
          <path d="M164 178L134 196" stroke="#002080" strokeWidth="16" strokeLinecap="round" />
          <circle cx="132" cy="198" r="9" fill="#F2BE94" />
          <path d="M210 176L236 162" stroke="#001763" strokeWidth="16" strokeLinecap="round" />
          <circle cx="238" cy="160" r="9" fill="#F2BE94" />

          {/* Cabeza expresiva */}
          <g className="dl-head-tilt">
            <circle cx="186" cy="112" r="34" fill="#F2BE94" />
            {/* Cabello recogido / moño */}
            <circle cx="192" cy="72" r="16" fill="#001452" />
            <path d="M152 108C152 84 168 74 188 74C208 74 220 88 220 108C206 98 184 96 152 108Z" fill="#001452" />
            {/* Ojos decididos */}
            <g className="dl-blink">
              <circle cx="176" cy="114" r="4.5" fill="#001452" />
              <circle cx="198" cy="114" r="4.5" fill="#001452" />
            </g>
            <path d="M181 128C185 133 192 133 196 128" stroke="#001452" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {/* PERSONAJE 2 (Derecha): Estudiante avanzando con calma con laptop/libro sobre la ruta azul */}
        <g className="dl-walker-bob">
          {/* Piernas */}
          <rect x="352" y="254" width="18" height="52" rx="9" fill="#001452" />
          <rect x="378" y="254" width="18" height="52" rx="9" fill="#001452" />
          <ellipse cx="360" cy="306" rx="14" ry="8" fill="#FDB913" />
          <ellipse cx="388" cy="306" rx="14" ry="8" fill="#FDB913" />

          {/* Torso celeste brillante */}
          <rect x="340" y="192" width="66" height="70" rx="28" fill="#3B63D6" />
          <path d="M374 192H380C394 192 406 204 406 218V242C406 254 396 262 384 262H374V192Z" fill="#002080" />

          {/* Brazo sosteniendo un libro dorado */}
          <path d="M402 214L426 202" stroke="#002080" strokeWidth="16" strokeLinecap="round" />
          <rect x="420" y="176" width="26" height="32" rx="6" transform="rotate(12 420 176)" fill="#FDB913" />
          <rect x="426" y="182" width="14" height="4" rx="2" transform="rotate(12 426 182)" fill="#001452" />

          {/* Cabeza */}
          <g className="dl-head-tilt-alt">
            <circle cx="373" cy="154" r="32" fill="#D99B72" />
            <path d="M341 150C341 128 355 118 373 118C391 118 405 128 405 150C394 140 374 138 341 150Z" fill="#001452" />
            <g className="dl-blink">
              <circle cx="363" cy="156" r="4.5" fill="#001452" />
              <circle cx="384" cy="156" r="4.5" fill="#001452" />
            </g>
            <path d="M366 168C370 174 378 174 382 168Z" fill="#FFFFFF" />
          </g>
        </g>

        {/* Destellos dorados */}
        <g className="dl-sparks">
          <path d="M312 104L316 116L328 120L316 124L312 136L308 124L296 120L308 116L312 104Z" fill="#FDB913" />
          <circle cx="444" cy="140" r="6" fill="#3B63D6" />
        </g>
      </svg>
    </div>
  );
}
