"use client";

import Link from "next/link";
import { useRef } from "react";
import { Isotipo } from "@/components/marca/Isotipo";
import { EASE, gsap, useGSAP } from "@/lib/gsap";
import styles from "./app.module.css";

/**
 * Confirmación con "estallido de sol": el disco rebota, los rayos salen
 * disparados y vuelven, y una lluvia de puntos amarillos se dispersa.
 */
export function Exito({ titulo, texto, alCerrar }: { titulo: string; texto: string; alCerrar: () => void }) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.from("[data-velo]", { opacity: 0, duration: 0.3 })
        .from("[data-caja]", { y: 40, scale: 0.92, opacity: 0, duration: 0.7, ease: EASE.rebote }, "<0.05")
        .from("[data-disco]", { scale: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" }, "<0.15")
        .from(
          "[data-rayo]",
          {
            drawSVG: "50% 50%",
            scale: 1.8,
            transformOrigin: "60px 60px",
            opacity: 0,
            stagger: 0.04,
            duration: 0.6,
          },
          "<0.1",
        )
        .from("[data-check]", { drawSVG: "0%", duration: 0.5, ease: "power2.out" }, "-=0.3")
        .fromTo(
          "[data-chispa]",
          { x: 0, y: 0, scale: 1, opacity: 1 },
          {
            x: (i) => Math.cos((i / 12) * Math.PI * 2) * gsap.utils.random(90, 150),
            y: (i) => Math.sin((i / 12) * Math.PI * 2) * gsap.utils.random(90, 150),
            scale: 0,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
          },
          "<-0.4",
        )
        .from("[data-texto] > *", { y: 16, opacity: 0, stagger: 0.07, duration: 0.6 }, "-=0.8")
        .to("[data-rayos]", { rotation: 360, duration: 30, ease: "none", repeat: -1 });
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className={styles.exito} role="dialog" aria-modal="true" aria-labelledby="exito-titulo">
      <div data-velo="" className={styles.velo} onClick={alCerrar} />
      <div data-caja="" className={styles.exitoCaja}>
        <div className={styles.exitoSol}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} data-chispa="" className={styles.chispa} />
          ))}
          <Isotipo tamano={120} />
          <svg viewBox="0 0 120 120" className={styles.checkSvg} aria-hidden="true">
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
        <div data-texto="" className={styles.exitoTexto}>
          <h2 id="exito-titulo">{titulo}</h2>
          <p>{texto}</p>
          <div className={styles.exitoAcciones}>
            <Link href="/mis-almuerzos" className="btn btn-primario">
              Ver mis almuerzos
            </Link>
            <button className="btn btn-borde" onClick={alCerrar}>
              Seguir aquí
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
