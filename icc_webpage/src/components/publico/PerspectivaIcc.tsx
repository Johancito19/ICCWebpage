"use client";

import { useEffect, useMemo, useRef } from "react";
import type { CSSProperties } from "react";
import { indicadoresIcc } from "@/data/publico";

type IndicadorItem = {
  nombre: string;
  valor: string;
};

type PerspectivaIccProps = {
  items?: ReadonlyArray<IndicadorItem>;
};

type DigitToken = {
  kind: "digit";
  target: number;
  totalSteps: number;
  cells: number[];
  digitIndex: number;
  digitCount: number;
};

type StaticToken = {
  kind: "static";
  char: string;
};

type ParsedToken = DigitToken | StaticToken;

type ParsedIndicator = {
  nombre: string;
  valor: string;
  tokens: ParsedToken[];
};

const CELL_HEIGHT_EM = 1.12;

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function remap(value: number, start: number, end: number) {
  if (end <= start) return value >= end ? 1 : 0;
  return clamp01((value - start) / (end - start));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Curva orgánica de explosión circular:
 * nace como un puntito definido en el centro, crece suavemente a círculo
 * y acelera de forma fluida hasta pintar toda la franja de esquina a esquina.
 */
function explosionScale(t: number): number {
  const u = clamp01(t);
  if (u <= 0) return 0;
  const dotIntro = clamp01(u / 0.05);
  const smoothDot = dotIntro * dotIntro * (3 - 2 * dotIntro);
  const radial = 0.008 * smoothDot + 0.992 * Math.pow(easeInOutQuad(u), 1.72);
  return Math.min(1, radial);
}

/**
 * Curva mecánica estilo tambor Pachinko / 777:
 * acelera rápido al inicio, desacelera progresivamente mostrando los dígitos pasar
 * y cierra con un micro-rebote de encaje (detent overshoot) antes de fijarse.
 */
function reelPosition(u: number, totalSteps: number): number {
  const t = clamp01(u);
  if (t <= 0) return 0;
  if (t >= 1) return totalSteps;

  const travel = clamp01(t / 0.88);
  const baseFrac = 1 - Math.pow(1 - travel, 2.45);

  let detent = 0;
  if (t > 0.78) {
    const settle = (t - 0.78) / 0.22;
    detent = Math.sin(settle * Math.PI) * Math.pow(1 - settle, 0.7) * 0.19;
  }

  return baseFrac * totalSteps + detent;
}

function parseIndicatorValue(valor: string): ParsedToken[] {
  const chars = Array.from(valor);
  const digitCount = chars.filter((c) => c >= "0" && c <= "9").length;
  let seenDigits = 0;

  return chars.map((ch) => {
    if (ch >= "0" && ch <= "9") {
      const target = Number(ch);
      const digitIndex = seenDigits;
      seenDigits += 1;

      const baseTurns = digitCount >= 3 ? 1 : 2;
      const turns = baseTurns + digitIndex;
      const totalSteps = turns * 10 + target;

      const cells: number[] = [];
      for (let step = 0; step <= totalSteps + 1; step += 1) {
        cells.push(step % 10);
      }

      return {
        kind: "digit",
        target,
        totalSteps,
        cells,
        digitIndex,
        digitCount,
      };
    }

    return {
      kind: "static",
      char: ch,
    };
  });
}

export default function PerspectivaIcc({
  items = indicadoresIcc,
}: PerspectivaIccProps) {
  const parsedItems = useMemo<ParsedIndicator[]>(
    () =>
      items.map((item) => ({
        nombre: item.nombre,
        valor: item.valor,
        tokens: parseIndicatorValue(item.valor),
      })),
    [items],
  );

  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const veilClipRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLHeadingElement>(null);

  const valueWrapRefs = useRef<Array<HTMLElement | null>>([]);
  const ruleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const labelRefs = useRef<Array<HTMLElement | null>>([]);
  const accentRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const stripRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const windowRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const suffixRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const band = bandRef.current;
    const veilClip = veilClipRef.current;
    const veil = veilRef.current;
    const ring = ringRef.current;
    const eyebrow = eyebrowRef.current;
    if (!runway || !stage || !band || !veilClip || !veil || !ring || !eyebrow) {
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      runway.dataset.stageMode = "static";
      return;
    }

    const itemCount = parsedItems.length;
    if (itemCount === 0) return;

    type Metrics = {
      bandW: number;
      bandH: number;
      stickyTop: number;
      maxRadius: number;
      restCenterX: number[];
      restCenterY: number[];
      restWidth: number[];
      showcaseScale: number;
      showcaseGap: number;
      isTwoRow: boolean;
    };

    let metrics: Metrics = {
      bandW: 1200,
      bandH: 356,
      stickyTop: 220,
      maxRadius: 700,
      restCenterX: [],
      restCenterY: [],
      restWidth: [],
      showcaseScale: 1.4,
      showcaseGap: 112,
      isTwoRow: false,
    };

    let currentProgress = 0;
    let targetProgress = 0;
    let rafId = 0;
    let lastTime = 0;

    const measure = () => {
      const savedTransforms: string[] = [];
      for (let i = 0; i < itemCount; i += 1) {
        const el = valueWrapRefs.current[i];
        savedTransforms[i] = el ? el.style.transform : "";
        if (el) el.style.transform = "none";
      }

      const bandRect = band.getBoundingClientRect();
      const bandW = bandRect.width || window.innerWidth;
      const bandH = bandRect.height || 356;

      const headerEl = document.querySelector<HTMLElement>(".pub-header");
      const headerH = headerEl ? headerEl.offsetHeight : 76;
      const availH = Math.max(bandH, window.innerHeight - headerH);
      const stickyTop = headerH + Math.max(0, (availH - bandH) / 2);
      stage.style.setProperty("--persp-sticky-top", `${stickyTop.toFixed(1)}px`);

      const maxRadius = Math.hypot(bandW / 2, bandH / 2) + 20;
      veilClip.style.setProperty(
        "--veil-dia",
        `${(maxRadius * 2).toFixed(1)}px`,
      );

      const restCenterX: number[] = [];
      const restCenterY: number[] = [];
      const restWidth: number[] = [];

      for (let i = 0; i < itemCount; i += 1) {
        const el = valueWrapRefs.current[i];
        if (!el) {
          restCenterX[i] = bandW / 2;
          restCenterY[i] = bandH / 2;
          restWidth[i] = 100;
          continue;
        }
        const rect = el.getBoundingClientRect();
        restCenterX[i] = rect.left + rect.width / 2 - bandRect.left;
        restCenterY[i] = rect.top + rect.height / 2 - bandRect.top;
        restWidth[i] = rect.width;
      }

      for (let i = 0; i < itemCount; i += 1) {
        const el = valueWrapRefs.current[i];
        if (el) el.style.transform = savedTransforms[i];
      }

      const isTwoRow = bandW < 768 && itemCount > 2;
      const desiredScale =
        bandW >= 1200
          ? 1.42
          : bandW >= 960
            ? 1.28
            : bandW >= 768
              ? 1.18
              : 1.14;

      // Espaciado amplio y simétrico en la fase blanca para recorrido fluido hacia las 4 columnas
      let showcaseScale = desiredScale;
      let showcaseGap = bandW >= 1280 ? 116 : bandW >= 960 ? 84 : 52;

      if (!isTwoRow) {
        const totalNaturalW = restWidth.reduce((acc, w) => acc + w, 0);
        const maxRowW = Math.min(bandW - 96, 1120);
        const availableForDigits = Math.max(
          200,
          maxRowW - Math.max(0, itemCount - 1) * showcaseGap,
        );
        if (totalNaturalW > 0) {
          showcaseScale = Math.min(
            desiredScale,
            availableForDigits / totalNaturalW,
          );
        }
        if (showcaseScale < 1.06 && itemCount > 1) {
          showcaseGap = Math.max(32, showcaseGap * 0.65);
          const retryAvailable = Math.max(
            200,
            maxRowW - (itemCount - 1) * showcaseGap,
          );
          if (totalNaturalW > 0) {
            showcaseScale = Math.min(
              desiredScale,
              retryAvailable / totalNaturalW,
            );
          }
        }
      } else {
        showcaseGap = Math.min(52, Math.max(28, bandW * 0.085));
        const half = Math.ceil(itemCount / 2);
        const row0Natural = restWidth
          .slice(0, half)
          .reduce((acc, w) => acc + w, 0);
        const row1Natural = restWidth
          .slice(half)
          .reduce((acc, w) => acc + w, 0);
        const maxRowNatural = Math.max(row0Natural, row1Natural, 1);
        const maxRowW = Math.max(240, bandW - 48);
        showcaseScale = Math.min(
          desiredScale,
          (maxRowW - showcaseGap) / maxRowNatural,
        );
      }

      metrics = {
        bandW,
        bandH,
        stickyTop,
        maxRadius,
        restCenterX,
        restCenterY,
        restWidth,
        showcaseScale: Math.max(0.95, showcaseScale),
        showcaseGap,
        isTwoRow,
      };
    };

    const getTargetProgress = () => {
      const runwayRect = runway.getBoundingClientRect();
      const stageHeight = stage.offsetHeight || metrics.bandH;
      const travel = Math.max(1, runway.offsetHeight - stageHeight);

      // Comienza suavemente justo cuando la franja sube hacia el centro de la pantalla
      const startTop =
        metrics.stickyTop + Math.min(200, window.innerHeight * 0.25);
      const endTop = metrics.stickyTop - travel;
      const totalSpan = Math.max(1, startTop - endTop);

      return clamp01((startTop - runwayRect.top) / totalSpan);
    };

    const render = (p: number, liveVelocity: number) => {
      // Fase 1: aparición uno por uno + giro Pachinko 777 en fondo blanco (p in [0.02, 0.62])
      const seqStart = 0.02;
      const seqEnd = 0.62;
      const slotSpan = (seqEnd - seqStart) / itemCount;

      const enterWeights: number[] = [];
      const enterOpacities: number[] = [];
      const enterRiseY: number[] = [];
      const lockPulses: number[] = [];
      const spinLocals: number[] = [];

      for (let i = 0; i < itemCount; i += 1) {
        const s0 = seqStart + i * slotSpan;
        const enterRaw = remap(p, s0, s0 + slotSpan * 0.24);
        const enterEase = easeOutCubic(enterRaw);
        const layoutWeight = easeInOutCubic(remap(p, s0, s0 + slotSpan * 0.3));
        const spinLocal = remap(p, s0 + slotSpan * 0.08, s0 + slotSpan * 0.96);

        enterWeights[i] = layoutWeight;
        enterOpacities[i] = enterEase;
        enterRiseY[i] = (1 - enterEase) * 28;
        spinLocals[i] = spinLocal;

        let pulse = 0;
        if (spinLocal > 0.86 && spinLocal < 1) {
          const u = (spinLocal - 0.86) / 0.14;
          pulse = Math.sin(u * Math.PI) * 0.045;
        }
        lockPulses[i] = pulse;
      }

      // Posiciones ópticamente centradas en la franja blanca (leftMargin === rightMargin)
      const showcaseCenterX: number[] = new Array(itemCount).fill(
        metrics.bandW / 2,
      );
      const showcaseCenterY: number[] = new Array(itemCount).fill(
        metrics.bandH / 2,
      );

      if (!metrics.isTwoRow) {
        let activeRowW = 0;
        for (let i = 0; i < itemCount; i += 1) {
          activeRowW +=
            enterWeights[i] * metrics.restWidth[i] * metrics.showcaseScale;
          if (i > 0) activeRowW += enterWeights[i] * metrics.showcaseGap;
        }
        let cursorX = (metrics.bandW - activeRowW) / 2;
        for (let i = 0; i < itemCount; i += 1) {
          if (i > 0) cursorX += enterWeights[i] * metrics.showcaseGap;
          const w =
            enterWeights[i] * metrics.restWidth[i] * metrics.showcaseScale;
          showcaseCenterX[i] = cursorX + w / 2;
          showcaseCenterY[i] = metrics.bandH / 2;
          cursorX += w;
        }
      } else {
        const half = Math.ceil(itemCount / 2);
        const row1Enter = enterWeights[half] ?? 0;
        const rowGap = Math.min(metrics.bandH * 0.34, 114);
        const row0Y = metrics.bandH / 2 - row1Enter * (rowGap * 0.5);
        const row1Y = metrics.bandH / 2 + rowGap * 0.5;

        const layoutRow = (startIdx: number, endIdx: number, rowY: number) => {
          let activeW = 0;
          for (let i = startIdx; i < endIdx; i += 1) {
            activeW +=
              enterWeights[i] * metrics.restWidth[i] * metrics.showcaseScale;
            if (i > startIdx) activeW += enterWeights[i] * metrics.showcaseGap;
          }
          let cx = (metrics.bandW - activeW) / 2;
          for (let i = startIdx; i < endIdx; i += 1) {
            if (i > startIdx) cx += enterWeights[i] * metrics.showcaseGap;
            const w =
              enterWeights[i] * metrics.restWidth[i] * metrics.showcaseScale;
            showcaseCenterX[i] = cx + w / 2;
            showcaseCenterY[i] = rowY;
            cx += w;
          }
        };

        layoutRow(0, half, row0Y);
        layoutRow(half, itemCount, row1Y);
      }

      // Fase 2: explosión circular desde el centro (puntito -> círculo -> pinta toda la sección)
      const blastT = remap(p, 0.66, 0.87);
      const circleScale = explosionScale(blastT);
      const currentRadius = metrics.maxRadius * circleScale;
      const veilAlpha = blastT <= 0 ? 0 : clamp01(blastT / 0.045);

      veil.style.opacity = veilAlpha.toFixed(4);
      veil.style.transform = `translate3d(-50%, -50%, 0) scale(${circleScale.toFixed(5)})`;

      // Sutil aro dorado expansivo acompañando el frente de la onda circular
      const ringProgress = remap(blastT, 0.04, 0.78);
      const ringOpacity =
        blastT > 0.03 && blastT < 0.8
          ? Math.sin(ringProgress * Math.PI) * 0.58
          : 0;
      const ringScale = Math.min(1.06, circleScale * 1.055 + 0.008);
      ring.style.opacity = ringOpacity.toFixed(4);
      ring.style.transform = `translate3d(-50%, -50%, 0) scale(${ringScale.toFixed(5)})`;

      // Fase 3: acoplamiento fluido de las cifras a sus columnas definitivas
      const dock = easeInOutCubic(remap(p, 0.68, 0.85));

      const blurMotion = clamp01(liveVelocity * 26);

      for (let i = 0; i < itemCount; i += 1) {
        const valueEl = valueWrapRefs.current[i];
        const parsed = parsedItems[i];
        const spinLocal = spinLocals[i];
        const opacity = enterOpacities[i];

        const currCenterX =
          metrics.restCenterX[i] +
          (showcaseCenterX[i] - metrics.restCenterX[i]) * (1 - dock);
        const currCenterY =
          metrics.restCenterY[i] +
          (showcaseCenterY[i] - metrics.restCenterY[i]) * (1 - dock);

        if (valueEl) {
          const dx = currCenterX - metrics.restCenterX[i];
          const dy =
            currCenterY - metrics.restCenterY[i] + enterRiseY[i] * (1 - dock);
          const baseScale = 1 + (metrics.showcaseScale - 1) * (1 - dock);
          const scale = baseScale * (1 + lockPulses[i] * (1 - dock));

          valueEl.style.opacity = opacity.toFixed(4);
          valueEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

          // Cada número invierte a blanco en el instante exacto en que la onda circular lo alcanza
          const distFromCenter = Math.hypot(
            currCenterX - metrics.bandW / 2,
            currCenterY - metrics.bandH / 2,
          );
          valueEl.dataset.tone =
            currentRadius >= distFromCenter - 8 ? "dark" : "light";
        }

        // Micro-barra dorada UNICAH bajo cada número durante el giro; desaparece al nacer la explosión
        const accentEl = accentRefs.current[i];
        if (accentEl) {
          const accentFadeOut = 1 - easeOutCubic(remap(p, 0.64, 0.72));
          const accentScale = easeOutCubic(remap(spinLocal, 0.02, 0.94));
          const accentOpacity =
            opacity * accentFadeOut * (spinLocal > 0.01 ? 1 : 0);
          accentEl.style.opacity = accentOpacity.toFixed(4);
          accentEl.style.transform = `scaleX(${accentScale.toFixed(4)})`;
        }

        // Tambores 777 (cascada izquierda -> derecha)
        const itemStrips = stripRefs.current[i] ?? [];
        const itemWindows = windowRefs.current[i] ?? [];
        const itemSuffixes = suffixRefs.current[i] ?? [];

        parsed.tokens.forEach((token, tIdx) => {
          if (token.kind === "digit") {
            const stripEl = itemStrips[tIdx];
            const windowEl = itemWindows[tIdx];
            if (!stripEl) return;

            const endFrac =
              token.digitCount <= 1
                ? 1
                : 0.66 + (token.digitIndex / (token.digitCount - 1)) * 0.34;
            const digitU = remap(spinLocal, 0, endFrac);
            const pos = reelPosition(digitU, token.totalSteps);
            const translateEm = -pos * CELL_HEIGHT_EM;

            stripEl.style.transform = `translate3d(0, ${translateEm.toFixed(4)}em, 0)`;

            const activeMidSpin =
              digitU > 0.02 && digitU < 0.8
                ? Math.sin(remap(digitU, 0.02, 0.8) * Math.PI)
                : 0;
            const blurPx = activeMidSpin * blurMotion * 1.15;
            stripEl.style.filter =
              blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none";

            if (windowEl) {
              const fracOffset = Math.abs(pos - Math.round(pos));
              windowEl.dataset.spinning = fracOffset > 0.03 ? "true" : "false";
            }
          } else {
            const suffixEl = itemSuffixes[tIdx];
            if (!suffixEl) return;
            const suffixT = easeOutCubic(remap(spinLocal, 0.88, 1));
            const suffixScale = 0.72 + 0.28 * suffixT;
            suffixEl.style.opacity = suffixT.toFixed(4);
            suffixEl.style.transform = `scale(${suffixScale.toFixed(4)})`;
          }
        });

        // Divisores y etiquetas entran justo después de que la onda pinta la sección
        const ruleEl = ruleRefs.current[i];
        if (ruleEl) {
          const rStart = 0.81 + i * 0.014;
          const rT = easeOutCubic(remap(p, rStart, rStart + 0.075));
          ruleEl.style.opacity = rT.toFixed(4);
          ruleEl.style.transform = `scaleX(${rT.toFixed(4)})`;
        }

        const labelEl = labelRefs.current[i];
        if (labelEl) {
          const lStart = 0.83 + i * 0.016;
          const lT = easeOutCubic(remap(p, lStart, lStart + 0.075));
          const lY = (1 - lT) * 14;
          labelEl.style.opacity = lT.toFixed(4);
          labelEl.style.transform = `translate3d(0, ${lY.toFixed(2)}px, 0)`;
        }
      }

      const eyebrowT = easeOutCubic(remap(p, 0.8, 0.89));
      const eyebrowY = (1 - eyebrowT) * 14;
      eyebrow.style.opacity = eyebrowT.toFixed(4);
      eyebrow.style.transform = `translate3d(0, ${eyebrowY.toFixed(2)}px, 0)`;
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const alpha = 1 - Math.exp(-16 * dt);
      const prev = currentProgress;
      currentProgress += (targetProgress - currentProgress) * alpha;
      const liveVelocity = Math.abs(currentProgress - prev) / Math.max(dt, 0.008);

      if (Math.abs(targetProgress - currentProgress) < 0.00035) {
        currentProgress = targetProgress;
        render(currentProgress, 0);
        lastTime = 0;
        return;
      }

      render(currentProgress, liveVelocity);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = getTargetProgress();
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncLayout = () => {
      measure();
      targetProgress = getTargetProgress();
      currentProgress = targetProgress;
      render(currentProgress, 0);
    };

    runway.dataset.stageMode = "pachinko";
    syncLayout();

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        syncLayout();
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!cancelled) syncLayout();
          })
        : null;
    if (resizeObserver) {
      resizeObserver.observe(band);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncLayout, { passive: true });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncLayout);
      delete runway.dataset.stageMode;
      stage.style.removeProperty("--persp-sticky-top");
      veilClip.style.removeProperty("--veil-dia");
    };
  }, [parsedItems]);

  return (
    <section
      ref={runwayRef}
      className="pub-perspective-runway"
      aria-labelledby="cifras"
    >
      <div ref={stageRef} className="pub-perspective-stage">
        <div ref={bandRef} className="pub-perspective-band">
          <div
            ref={veilClipRef}
            className="pub-perspective-veil-clip"
            aria-hidden="true"
          >
            <div ref={veilRef} className="pub-perspective-veil" />
            <div ref={ringRef} className="pub-perspective-ring" />
          </div>

          <div className="pub-container pub-perspective-inner">
            <h2
              ref={eyebrowRef}
              className="pub-eyebrow pub-perspective-eyebrow"
              id="cifras"
            >
              ICC en perspectiva
            </h2>

            <dl className="pub-perspective-grid">
              {parsedItems.map((item, itemIdx) => (
                <div className="pub-perspective-item" key={item.nombre}>
                  <span
                    ref={(el) => {
                      ruleRefs.current[itemIdx] = el;
                    }}
                    className="pub-perspective-rule"
                    aria-hidden="true"
                  />

                  <dt
                    ref={(el) => {
                      labelRefs.current[itemIdx] = el;
                    }}
                    className="pub-perspective-label"
                  >
                    {item.nombre}
                  </dt>

                  <dd
                    ref={(el) => {
                      valueWrapRefs.current[itemIdx] = el;
                    }}
                    className="pub-perspective-value"
                    aria-label={item.valor}
                  >
                    <span className="pub-sr-only">{item.valor}</span>

                    <span className="pub-reel-group" aria-hidden="true">
                      {item.tokens.map((token, tokenIdx) => {
                        if (token.kind === "digit") {
                          return (
                            <span
                              key={`d-${itemIdx}-${tokenIdx}`}
                              ref={(el) => {
                                if (!windowRefs.current[itemIdx]) {
                                  windowRefs.current[itemIdx] = [];
                                }
                                windowRefs.current[itemIdx][tokenIdx] = el;
                              }}
                              className="pub-reel-window"
                            >
                              <span
                                ref={(el) => {
                                  if (!stripRefs.current[itemIdx]) {
                                    stripRefs.current[itemIdx] = [];
                                  }
                                  stripRefs.current[itemIdx][tokenIdx] = el;
                                }}
                                className="pub-reel-strip"
                                style={
                                  {
                                    "--reel-target": token.totalSteps,
                                  } as CSSProperties
                                }
                              >
                                {token.cells.map((digit, cellIdx) => (
                                  <span
                                    key={cellIdx}
                                    className="pub-reel-cell"
                                  >
                                    {digit}
                                  </span>
                                ))}
                              </span>
                            </span>
                          );
                        }

                        return (
                          <span
                            key={`s-${itemIdx}-${tokenIdx}`}
                            ref={(el) => {
                              if (!suffixRefs.current[itemIdx]) {
                                suffixRefs.current[itemIdx] = [];
                              }
                              suffixRefs.current[itemIdx][tokenIdx] = el;
                            }}
                            className="pub-reel-suffix"
                          >
                            {token.char}
                          </span>
                        );
                      })}
                    </span>

                    <span
                      ref={(el) => {
                        accentRefs.current[itemIdx] = el;
                      }}
                      className="pub-reel-accent"
                      aria-hidden="true"
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
