"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type FotoReveladaProps = {
  className?: string;
  children: ReactNode;
};

export default function FotoRevelada({ className = "", children }: FotoReveladaProps) {
  const figureRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = figureRef.current;
    if (!root) return;

    const img = root.querySelector("img");
    if (!img) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      root.classList.add("is-done");
      return;
    }

    let done = false;
    let animation: Animation | null = null;

    const finish = () => {
      if (done) return;
      done = true;
      animation?.cancel();
      root.classList.remove("is-armed", "is-developing");
      root.classList.add("is-done");
    };

    const arm = () => {
      if (!done) root.classList.add("is-armed");
    };

    const run = async () => {
      if (done) return;
      arm();

      try {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          });
        }
      } catch {
        // Show final image if decode/load fails
      }

      if (done) return;
      root.classList.add("is-developing");

      if (typeof img.animate !== "function") {
        finish();
        return;
      }

      animation = img.animate(
        [
          { filter: "grayscale(1) contrast(0.55) brightness(1.3)", transform: "scale(1.06)" },
          { filter: "grayscale(0.8) contrast(0.82) brightness(1.14)", offset: 0.3 },
          { filter: "grayscale(0.35) contrast(0.95) brightness(1.04)", offset: 0.62 },
          { filter: "grayscale(0) contrast(1) brightness(1)", transform: "scale(1)" },
        ],
        {
          duration: 1600,
          easing: "cubic-bezier(0.3, 0.2, 0.3, 1)",
          fill: "both",
        }
      );

      root.classList.remove("is-armed");
      animation.finished.then(finish, finish);
    };

    const rect = root.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight * 1.25) {
      arm();
    }

    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          arm();
          nearObserver.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px 25% 0px" }
    );

    const visibleThreshold = Math.min(
      0.25,
      (0.4 * window.innerHeight) / Math.max(1, rect.height || 400)
    );
    const seenObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          seenObserver.disconnect();
          void run();
        }
      },
      { threshold: visibleThreshold }
    );

    nearObserver.observe(root);
    seenObserver.observe(root);

    return () => {
      nearObserver.disconnect();
      seenObserver.disconnect();
      finish();
    };
  }, []);

  return (
    <figure ref={figureRef} className={`${className} pub-photo-develop`.trim()}>
      {children}
    </figure>
  );
}
