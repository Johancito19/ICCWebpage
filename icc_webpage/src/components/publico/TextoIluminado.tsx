"use client";

import { useEffect, useRef } from "react";

type TextoIluminadoProps = {
  id: string;
  className?: string;
  lines: ReadonlyArray<string>;
};

export default function TextoIluminado({ id, className = "", lines }: TextoIluminadoProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const wordNodes = Array.from(heading.querySelectorAll<HTMLSpanElement>(".pub-wh-word"));
    if (wordNodes.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      wordNodes.forEach((node) => node.classList.add("is-on"));
      return;
    }

    heading.classList.add("pub-wh-active");

    let lastLitCount = -1;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = heading.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.88;
      const end = vh * 0.42;

      const rawProgress = (start - rect.top) / Math.max(1, start - end + rect.height);
      const progress = Math.max(0, Math.min(1, rawProgress));

      const atPageBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const litCount = atPageBottom
        ? wordNodes.length
        : Math.round(progress * wordNodes.length);

      if (litCount === lastLitCount) return;
      lastLitCount = litCount;

      wordNodes.forEach((node, index) => {
        node.classList.toggle("is-on", index < litCount);
      });
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      heading.classList.remove("pub-wh-active");
    };
  }, []);

  return (
    <h2 ref={headingRef} className={`${className} pub-wh`.trim()} id={id}>
      {lines.map((line, lineIndex) => {
        const words = line.split(" ");
        return (
          <span key={line} className="pub-wh-line">
            {words.map((word, wordIndex) => (
              <span key={`${lineIndex}-${wordIndex}-${word}`} className="pub-wh-word">
                {word}
                {wordIndex < words.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
        );
      })}
    </h2>
  );
}
