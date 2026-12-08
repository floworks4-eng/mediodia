"use client";

import { useRef } from "react";
import { gsap, MOVIMIENTO_REDUCIDO, useGSAP } from "@/lib/gsap";
import { Isotipo } from "@/components/marca/Isotipo";
import styles from "./landing.module.css";

/**
 * Pantalla de carga: el sol dibuja sus rayos, cuenta hasta 100 y su disco
 * crece hasta cubrir la pantalla; luego la cortina sube y revela la página.
 */
export function Precarga({ alTerminar }: { alTerminar: () => void }) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const yaVisto = sessionStorage.getItem("md-precarga") === "1";
      const reducido = window.matchMedia(MOVIMIENTO_REDUCIDO).matches;
      if (yaVisto || reducido) {
        gsap.set(raiz.current, { autoAlpha: 0 });
        alTerminar();
        return;
      }
      document.documentElement.style.overflow = "hidden";
      const contador = { v: 0 };
      const numero = raiz.current!.querySelector("[data-numero]")!;
      const disco = raiz.current!.querySelector("[data-disco]") as SVGCircleElement;
      const diametro = disco.getBoundingClientRect().width || 40;
      const cubrir = (Math.hypot(window.innerWidth, window.innerHeight) / diametro) * 1.1;

      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem("md-precarga", "1");
          document.documentElement.style.overflow = "";
          gsap.set(raiz.current, { display: "none" });
        },
      });
      tl.from("[data-rayo]", {
        drawSVG: "50% 50%",
        opacity: 0,
        stagger: 0.07,
        duration: 0.5,
        ease: "power2.out",
      })
        .from("[data-disco]", { scale: 0, duration: 0.8, ease: "back.out(2)" }, 0.1)
        .to("[data-rayos]", { rotation: 270, duration: 2.2, ease: "power2.inOut" }, 0.2)
        .to(
          contador,
          {
            v: 100,
            duration: 1.6,
            ease: "power2.inOut",
            onUpdate: () => (numero.textContent = String(Math.round(contador.v)).padStart(2, "0")),
          },
          0.2,
        )
        .to("[data-texto]", { opacity: 0, y: -10, duration: 0.3 }, "-=0.2")
        .to("[data-rayo]", { drawSVG: "100% 100%", opacity: 0, duration: 0.35, stagger: 0.02 }, "<")
        .to("[data-contorno]", { opacity: 0, duration: 0.2 }, "<")
        .to("[data-disco]", { scale: cubrir, duration: 0.9, ease: "power3.in" })
        .add(alTerminar, "-=0.15")
        .to(raiz.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "+=0.05");
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className={styles.precarga} aria-hidden="true">
      <Isotipo tamano={88} />
      <div data-texto="" className={styles.precargaTexto}>
        <span data-numero="" className="num">
          00
        </span>
        <span>Preparando tu almuerzo</span>
      </div>
    </div>
  );
}
