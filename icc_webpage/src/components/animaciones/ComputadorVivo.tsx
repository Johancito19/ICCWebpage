"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";

export default function ComputadorVivo() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [excited, setExcited] = useState(false);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setEyeOffset({
      x: Math.max(-4.5, Math.min(4.5, nx * 4.5)),
      y: Math.max(-3, Math.min(3, ny * 3)),
    });
  }

  function handlePointerLeave() {
    setEyeOffset({ x: 0, y: 0 });
  }

  function triggerCelebrate() {
    setExcited(true);
    window.setTimeout(() => setExcited(false), 1400);
  }

  return (
    <div
      ref={wrapRef}
      className={`duo-stage ${excited ? "is-excited" : ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={triggerCelebrate}
      role="button"
      tabIndex={0}
      aria-label="Computador vivo ICC: haz clic para saludar"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerCelebrate();
        }
      }}
    >
      <svg
        className="duo-svg"
        viewBox="0 0 280 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Sombra elástica en el suelo */}
        <ellipse className="duo-shadow" cx="140" cy="214" rx="68" ry="10" fill="#001452" fillOpacity="0.14" />

        {/* Partículas / sintaxis flotante alrededor */}
        <g className="duo-float-slow">
          <rect x="28" y="54" width="32" height="22" rx="8" fill="#FDB913" />
          <text x="44" y="69" textAnchor="middle" fill="#001452" fontSize="11" fontWeight="700" fontFamily="monospace">
            {"</>"}
          </text>
        </g>

        <g className="duo-float-alt">
          <rect x="220" y="42" width="34" height="22" rx="8" fill="#DCE5F7" />
          <text x="237" y="57" textAnchor="middle" fill="#002080" fontSize="11" fontWeight="700" fontFamily="monospace">
            {"{ }"}
          </text>
        </g>

        {/* Globo de celebración al hacer clic */}
        <g className="duo-pop-badge" transform="translate(178, 12)">
          <rect x="0" y="0" width="76" height="26" rx="13" fill="#FDB913" />
          <path d="M16 24L10 31L23 26Z" fill="#FDB913" />
          <text x="38" y="17" textAnchor="middle" fill="#001452" fontSize="11" fontWeight="700">
            ¡Compiló! ✓
          </text>
        </g>

        {/* Cuerpo entero del computador con respiración / salto squash & stretch */}
        <g className="duo-body-bounce">
          {/* Base y soporte */}
          <path d="M124 176H156L164 198H116L124 176Z" fill="#001452" />
          <rect x="96" y="194" width="88" height="12" rx="6" fill="#002080" />
          <rect x="102" y="196" width="76" height="4" rx="2" fill="#3B63D6" fillOpacity="0.45" />

          {/* Carcasa del monitor */}
          <rect x="54" y="44" width="172" height="136" rx="24" fill="#002080" />
          {/* Volumen inferior estilo Duolingo */}
          <path d="M54 150H226V156C226 169.255 215.255 180 202 180H78C64.7452 180 54 169.255 54 156V150Z" fill="#001452" />
          {/* Brillo superior limpio */}
          <rect x="74" y="50" width="132" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.18" />

          {/* Pantalla interior */}
          <rect x="68" y="60" width="144" height="96" rx="14" fill="#001452" />

          {/* Líneas de código animadas en la parte inferior de la pantalla */}
          <g className="duo-code-lines">
            <rect className="duo-code-1" x="82" y="128" width="38" height="5" rx="2.5" fill="#FDB913" />
            <rect className="duo-code-2" x="126" y="128" width="54" height="5" rx="2.5" fill="#6D94FF" />
            <rect className="duo-code-3" x="82" y="139" width="68" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.45" />
            <rect className="duo-cursor-blink" x="155" y="138" width="4" height="7" rx="1.5" fill="#FDB913" />
          </g>

          {/* Cara expresiva (ojos que siguen el cursor + parpadeo) */}
          <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
            {excited ? (
              <>
                {/* Ojos felices en arco ^ ^ */}
                <path d="M104 98C107 90 117 90 120 98" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M160 98C163 90 173 90 176 98" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                {/* Mejillas doradas sutiles */}
                <ellipse cx="97" cy="106" rx="7" ry="4" fill="#FDB913" fillOpacity="0.45" />
                <ellipse cx="183" cy="106" rx="7" ry="4" fill="#FDB913" fillOpacity="0.45" />
                {/* Sonrisa abierta */}
                <path d="M128 106C132 117 148 117 152 106Z" fill="#FDB913" />
              </>
            ) : (
              <>
                <g className="duo-blink">
                  <ellipse cx="112" cy="95" rx="9" ry="11" fill="#FFFFFF" />
                  <circle cx={113 + eyeOffset.x * 0.45} cy={95 + eyeOffset.y * 0.45} r="4.5" fill="#001452" />
                  <circle cx={115 + eyeOffset.x * 0.45} cy={92 + eyeOffset.y * 0.45} r="1.8" fill="#FFFFFF" />

                  <ellipse cx="168" cy="95" rx="9" ry="11" fill="#FFFFFF" />
                  <circle cx={169 + eyeOffset.x * 0.45} cy={95 + eyeOffset.y * 0.45} r="4.5" fill="#001452" />
                  <circle cx={171 + eyeOffset.x * 0.45} cy={92 + eyeOffset.y * 0.45} r="1.8" fill="#FFFFFF" />
                </g>
                {/* Sonrisa amigable */}
                <path d="M131 108C136 114 144 114 149 108" stroke="#FDB913" strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Luz LED de estado en el marco inferior */}
          <circle cx="140" cy="166" r="3.5" fill="#10B981" className="duo-led-pulse" />
        </g>
      </svg>
    </div>
  );
}
