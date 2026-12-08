"use client";

import { useRef } from "react";
import { gsap, MOVIMIENTO_COMPLETO, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Isotipo } from "@/components/marca/Isotipo";
import styles from "./landing.module.css";

const PLATOS = [
  "Silpancho",
  "Sajta de pollo",
  "Ají de fideo",
  "Fricasé",
  "Pique macho",
  "Sopa de maní",
  "Risotto de quinua",
  "Milanesa",
  "Chairo",
];

/** Cinta infinita de platos: cambia de dirección y se inclina según la velocidad del scroll. */
export function Marquesina() {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const loop = gsap.to("[data-cinta]", { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
        const inclinar = gsap.quickTo("[data-cinta]", "skewX", { duration: 0.5, ease: "power3.out" });
        ScrollTrigger.create({
          trigger: raiz.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (st) => {
            const v = st.getVelocity();
            gsap.to(loop, {
              timeScale:
                st.direction === 1 ? 1 + Math.min(Math.abs(v) / 400, 4) : -1 - Math.min(Math.abs(v) / 400, 4),
              duration: 0.3,
              overwrite: true,
            });
            inclinar(gsap.utils.clamp(-10, 10, v / -300));
          },
          onLeave: () => inclinar(0),
          onLeaveBack: () => inclinar(0),
        });
        // vuelve a la velocidad normal cuando se deja de hacer scroll
        const calmar = () => {
          gsap.to(loop, { timeScale: Math.sign(loop.timeScale()) || 1, duration: 0.8 });
          inclinar(0);
        };
        ScrollTrigger.addEventListener("scrollEnd", calmar);
        return () => ScrollTrigger.removeEventListener("scrollEnd", calmar);
      });
    },
    { scope: raiz },
  );

  const fila = [...PLATOS, ...PLATOS];
  return (
    <div ref={raiz} className={styles.marquesina} aria-hidden="true">
      <div data-cinta="" className={styles.cinta}>
        {fila.map((p, i) => (
          <span key={i} className={styles.cintaItem}>
            {p}
            <Isotipo tamano={28} />
          </span>
        ))}
      </div>
    </div>
  );
}
