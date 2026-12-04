"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { MouseEvent, ReactNode } from "react";

const HEADING_WORDS = ["En", "esta", "página", "verás..."] as const;

type AccesoItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  illustration: ReactNode;
};

const accesos: ReadonlyArray<AccesoItem> = [
  {
    id: "plan",
    title: "Plan de estudios",
    description: "Explora tu ruta académica",
    href: "/academico",
    illustration: (
      <svg
        className="pub-quick-artwork-svg"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Libreta académica monocromática refinada */}
        <rect x="28" y="18" width="68" height="84" rx="8" />
        <line x1="42" y1="18" x2="42" y2="102" />
        <path d="M22 34H33M22 50H33M22 66H33M22 82H33" />
        <rect x="53" y="34" width="32" height="14" rx="3" />
        <path d="M53 62H85M53 74H79M53 86H70" />
      </svg>
    ),
  },
  {
    id: "docentes",
    title: "Docentes",
    description: "Principales guía de los estudiantes",
    href: "/docentes",
    illustration: (
      <svg
        className="pub-quick-artwork-svg"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Sombrero académico (birrete) monocromático refinado */}
        <path d="M14 52L60 30L106 52L60 74L14 52Z" />
        <path d="M32 61V84C46 95 74 95 88 84V61" />
        <path d="M60 52L98 59V83" />
        <circle cx="98" cy="87" r="3.2" />
      </svg>
    ),
  },
  {
    id: "voz",
    title: "Voz Estudiantil",
    description: "Comparte lo que piensas",
    href: "#voz-estudiantil",
    illustration: (
      <svg
        className="pub-quick-artwork-svg"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Globito de texto monocromático refinado */}
        <path d="M100 76C100 82.6274 94.6274 88 88 88H43L22 102V34C22 27.3726 27.3726 22 34 22H88C94.6274 22 100 27.3726 100 34V76Z" />
        <path d="M40 47H82M40 61H68" />
      </svg>
    ),
  },
  {
    id: "asociacion",
    title: "Asociación",
    description: "Unión y representación",
    href: "/asociacion",
    illustration: (
      <svg
        className="pub-quick-artwork-svg"
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Tres figuras de usuario monocromáticas con base cerrada */}
        {/* Usuario central */}
        <circle cx="60" cy="40" r="11.5" />
        <path d="M37 87C37 73.7452 47.2975 63 60 63C72.7025 63 83 73.7452 83 87C83 90.866 79.866 94 76 94H44C40.134 94 37 90.866 37 87Z" />
        {/* Usuario izquierdo */}
        <circle cx="29" cy="49" r="8.5" />
        <path d="M38.5 94H18C14.6863 94 12 91.3137 12 88V86.5C12 76.835 19.6112 69 29 69C33.4 69 37.4 70.6 40.4 73.3" />
        {/* Usuario derecho */}
        <circle cx="91" cy="49" r="8.5" />
        <path d="M81.5 94H102C105.314 94 108 91.3137 108 88V86.5C108 76.835 100.389 69 91 69C86.6 69 82.6 70.6 79.6 73.3" />
      </svg>
    ),
  },
];

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function remap(value: number, start: number, end: number) {
  return clamp01((value - start) / (end - start));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function AccesosRapidos() {
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cardRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const inner = innerRef.current;
    const heading = headingRef.current;
    if (!runway || !stage || !inner || !heading) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      runway.dataset.stageMode = "static";
      return;
    }

    let centerOffsetY = 0;
    let startScale = 1.76;
    let currentProgress = 0;
    let targetProgress = 0;
    let rafId = 0;
    let lastTime = 0;

    const measure = () => {
      const vw = window.innerWidth;
      startScale =
        vw >= 1200 ? 1.76 : vw >= 1024 ? 1.54 : vw >= 640 ? 1.36 : 1.16;
      const headingCenter = heading.offsetTop + heading.offsetHeight / 2;
      const innerCenter = inner.offsetHeight / 2;
      centerOffsetY = innerCenter - headingCenter;
    };

    const getTargetProgress = () => {
      const runwayRect = runway.getBoundingClientRect();
      const stageHeight = stage.offsetHeight || window.innerHeight;
      const headerHeight = Math.max(0, window.innerHeight - stageHeight);

      const startTop = window.innerHeight * 0.94;
      const travel = Math.max(1, runway.offsetHeight - stageHeight);
      const endTop = headerHeight - travel;
      const totalSpan = Math.max(1, startTop - endTop);

      return clamp01((startTop - runwayRect.top) / totalSpan);
    };

    const render = (p: number) => {
      wordRefs.current.forEach((wordEl, idx) => {
        if (!wordEl) return;
        const start = 0.02 + idx * 0.065;
        const end = start + 0.14;
        const raw = remap(p, start, end);
        const t = easeOutCubic(raw);
        const opacity = clamp01(Math.pow(t, 0.55));
        const y = (1 - t) * 22;
        const wordScale = 0.94 + 0.06 * t;
        const clipBottom = (1 - t) * 100;

        wordEl.style.opacity = opacity.toFixed(4);
        wordEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${wordScale.toFixed(4)})`;
        wordEl.style.clipPath =
          clipBottom > 0.5 ? `inset(-8% 0 ${clipBottom.toFixed(1)}% 0)` : "none";
      });

      const lift = easeInOutCubic(remap(p, 0.43, 0.59));
      const y = centerOffsetY * (1 - lift);
      const scale = 1 + (startScale - 1) * (1 - lift);
      heading.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

      cardRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const start = 0.54 + idx * 0.06;
        const end = start + 0.14;
        const ct = easeOutCubic(remap(p, start, end));
        const cy = (1 - ct) * 44;
        const cScale = 0.95 + 0.05 * ct;

        cardEl.style.opacity = ct.toFixed(4);
        cardEl.style.transform = `translate3d(0, ${cy.toFixed(2)}px, 0) scale(${cScale.toFixed(4)})`;
        cardEl.style.pointerEvents = ct > 0.6 ? "auto" : "none";
      });
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const alpha = 1 - Math.exp(-18 * dt);
      currentProgress += (targetProgress - currentProgress) * alpha;

      if (Math.abs(targetProgress - currentProgress) < 0.0004) {
        currentProgress = targetProgress;
        render(currentProgress);
        lastTime = 0;
        return;
      }

      render(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = getTargetProgress();
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measure();
      targetProgress = getTargetProgress();
      currentProgress = targetProgress;
      render(currentProgress);
    };

    runway.dataset.stageMode = "apple";
    measure();
    targetProgress = getTargetProgress();
    currentProgress = targetProgress;
    render(currentProgress);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      delete runway.dataset.stageMode;
    };
  }, []);

  const handleHashClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const hash = href.slice(1);
    const target = document.getElementById(hash);
    if (!target) return;
    event.preventDefault();
    window.history.pushState(null, "", `/#${hash}`);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={runwayRef}
      className="pub-quick-runway"
      id="accesos"
      aria-labelledby="accesos-titulo"
    >
      <div ref={stageRef} className="pub-quick-stage">
        <div ref={innerRef} className="pub-container pub-quick-stage-inner">
          <h2 ref={headingRef} className="pub-quick-heading" id="accesos-titulo">
            {HEADING_WORDS.map((word, index) => (
              <span
                key={word}
                ref={(el) => {
                  wordRefs.current[index] = el;
                }}
                className="pub-quick-word"
              >
                {word}
                {index < HEADING_WORDS.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </h2>

          <nav className="pub-quick-nav" aria-label="Accesos rápidos">
            <ul className="pub-quick-list">
              {accesos.map(({ id, title, description, href, illustration }, index) => {
                const content = (
                  <>
                    <span className="pub-quick-top">
                      <span className="pub-quick-copy">
                        <span className="pub-quick-title">{title}</span>
                        <span className="pub-quick-description">{description}</span>
                      </span>
                    </span>

                    <span className="pub-quick-artwork" aria-hidden="true">
                      {illustration}
                    </span>
                  </>
                );

                return (
                  <li
                    key={id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className="pub-quick-item"
                  >
                    {href.startsWith("#") ? (
                      <a
                        className="pub-quick-card"
                        href={href}
                        onClick={(event) => handleHashClick(event, href)}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link className="pub-quick-card" href={href}>
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
