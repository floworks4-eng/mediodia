"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import { Isotipo, SOL_CENTRO } from "@/components/marca/Isotipo";
import { Logotipo } from "@/components/marca/Logotipo";
import styles from "./landing.module.css";

/** Cierre: un sol amarillo sale desde abajo (máscara circular) y llena la pantalla. */
export function Cierre() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        gsap.fromTo(
          "[data-amanecer]",
          { clipPath: "circle(9% at 50% 105%)" },
          {
            clipPath: "circle(150% at 50% 105%)",
            ease: "none",
            scrollTrigger: { trigger: raiz.current, start: "top 80%", end: "top top", scrub: 0.6 },
          },
        );
        gsap.to("[data-sol-cierre] [data-rayos]", {
          rotation: 180,
          svgOrigin: SOL_CENTRO,
          ease: "none",
          scrollTrigger: { trigger: raiz.current, start: "top bottom", end: "bottom bottom", scrub: true },
        });
        const titulo = SplitText.create("[data-titulo-cierre]", { type: "words", mask: "words" });
        gsap.from(titulo.words, {
          yPercent: 110,
          stagger: 0.06,
          duration: 1,
          scrollTrigger: { trigger: raiz.current, start: "top 30%" },
        });
        return () => titulo.revert();
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={styles.cierre}>
      <div data-amanecer="" className={styles.amanecer}>
        <div data-sol-cierre="" className={styles.solCierre} aria-hidden="true">
          <Isotipo tamano="100%" />
        </div>
        <h2 data-titulo-cierre="" className={styles.cierreTitulo}>
          Mañana a las 12:30, tu almuerzo ya está listo.
        </h2>
        <div className={styles.ctas}>
          <Link href="/app" className="btn btn-primario">
            Reservar mi almuerzo
          </Link>
          <Link href="/negocio" className="btn btn-borde">
            Registrar mi restaurante
          </Link>
        </div>
      </div>
      <footer className={styles.pie}>
        <Logotipo animacion="fijo" tono="oscuro" />
        <p>Proyecto académico · Demo con pagos simulados · La Paz, Bolivia</p>
      </footer>
    </section>
  );
}
