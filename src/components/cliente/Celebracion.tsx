"use client";

import { useRef } from "react";
import { Isotipo, SOL_CENTRO } from "@/components/marca/Isotipo";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./cliente.module.css";

/**
 * Estallido de sol: el disco rebota, los rayos se dibujan desde el centro,
 * aparece un check y una lluvia de puntos se dispersa.
 */
export function Celebracion({ tamano = 120 }: { tamano?: number }) {
  const raiz = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.from("[data-disco]", { scale: 0, svgOrigin: SOL_CENTRO, duration: 0.9, ease: "elastic.out(1, 0.5)" })
        .from(
          "[data-rayo]",
          { drawSVG: "0% 0%", opacity: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" },
          "<0.15",
        )
        .from("[data-check]", { drawSVG: "0%", duration: 0.45, ease: "power2.out" }, "-=0.25")
        .fromTo(
          "[data-chispa]",
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: (i) => Math.cos((i / 14) * Math.PI * 2) * gsap.utils.random(tamano * 0.7, tamano * 1.2),
            y: (i) => Math.sin((i / 14) * Math.PI * 2) * gsap.utils.random(tamano * 0.7, tamano * 1.2),
            scale: 0,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
          },
          "<-0.35",
        )
        .to("[data-rayos]", { rotation: 360, svgOrigin: SOL_CENTRO, duration: 30, ease: "none", repeat: -1 });
    },
    { scope: raiz },
  );
  return (
    <div
      ref={raiz}
      className={styles.celebracion}
      style={{ width: tamano, height: tamano }}
      aria-hidden="true"
    >
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} data-chispa="" className={styles.chispa} />
      ))}
      <Isotipo tamano={tamano} />
      <svg viewBox="0 0 120 120" className={styles.checkSvg}>
        <path
          data-check=""
          d="M49 61l8 8 15-17"
          fill="none"
          stroke="var(--tinta)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
