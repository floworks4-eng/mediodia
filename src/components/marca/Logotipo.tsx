"use client";

import { useRef } from "react";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { Isotipo, SOL_CENTRO } from "./Isotipo";
import styles from "./Logotipo.module.css";

interface Props {
  tono?: "claro" | "oscuro";
  /** "intro": entrada completa; "nav": sol que gira con el scroll; "fijo": sin animación. */
  animacion?: "intro" | "nav" | "fijo";
  tamano?: "chico" | "medio" | "grande";
  /** Retraso antes de la entrada (segundos). */
  retraso?: number;
  className?: string;
}

export function Logotipo({
  tono = "claro",
  animacion = "nav",
  tamano = "chico",
  retraso = 0,
  className,
}: Props) {
  const raiz = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (animacion === "fijo") return;
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const rayos = "[data-rayos]";

        if (animacion === "intro") {
          const tl = gsap.timeline({ delay: retraso });
          tl.from("[data-sol]", { yPercent: 70, opacity: 0, duration: 1.2 })
            .from(
              "[data-disco]",
              { scale: 0.35, svgOrigin: SOL_CENTRO, duration: 1, ease: EASE.rebote },
              "<0.1",
            )
            .from("[data-contorno]", { drawSVG: "0%", duration: 0.7, ease: "power2.inOut" }, "<0.25")
            .from("[data-rayo]", { drawSVG: "50% 50%", opacity: 0, duration: 0.5, stagger: 0.06 }, "<0.15")
            .from("[data-letra]", { yPercent: 110, opacity: 0, duration: 0.8, stagger: 0.035 }, "<0.2")
            .to(rayos, { rotation: 360, svgOrigin: SOL_CENTRO, duration: 60, ease: "none", repeat: -1 });
        }

        if (animacion === "nav") {
          // Los rayos giran según el avance del scroll: el sol "acompaña" la lectura.
          gsap.to(rayos, {
            rotation: 360,
            svgOrigin: SOL_CENTRO,
            ease: "none",
            scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6 },
          });
        }
      });

      // Microinteracción al pasar el mouse: los rayos dan media vuelta y el disco rebota.
      const el = raiz.current!;
      const entrar = () => {
        gsap.to(el.querySelector("[data-giro]"), {
          rotation: "+=45",
          svgOrigin: SOL_CENTRO,
          duration: 0.8,
          ease: EASE.rebote,
          overwrite: "auto",
        });
        gsap.fromTo(
          el.querySelector("[data-disco]"),
          { scale: 0.85, svgOrigin: SOL_CENTRO },
          { scale: 1, svgOrigin: SOL_CENTRO, duration: 0.6, ease: EASE.rebote, overwrite: "auto" },
        );
      };
      el.addEventListener("mouseenter", entrar);
      return () => {
        el.removeEventListener("mouseenter", entrar);
        mm.revert();
      };
    },
    { scope: raiz, dependencies: [animacion, retraso] },
  );

  return (
    <span
      ref={raiz}
      className={`${styles.logo} ${styles[tamano]} ${tono === "oscuro" ? styles.oscuro : ""} ${className ?? ""}`}
    >
      <Isotipo tono={tono} tamano="1.15em" />
      <span className={styles.palabra} role="img" aria-label="mediodía">
        {"mediodía".split("").map((letra, i) => (
          <span key={i} className={styles.mascara} aria-hidden="true">
            <span data-letra="" className={styles.letra}>
              {letra}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
