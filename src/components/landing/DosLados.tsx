"use client";

import { useRef } from "react";
import { DATO_COMISIONES } from "@/data/pitch";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { Isotipo, SOL_CENTRO } from "@/components/marca/Isotipo";
import styles from "./pitch.module.css";

const OFICINISTA = [
  "Hace fila 20 o 30 minutos de su hora de almuerzo.",
  "Llega tarde y el plato que quería ya se acabó.",
  "Cada mes el mismo almuerzo le cuesta más.",
];
const RESTAURANTE = [
  "No sabe cuántas porciones cocinar: le sobra o le falta.",
  "Lo que sobra se bota; lo que falta es una venta perdida.",
  "Las apps de reparto pueden cobrar 20–30 % de la venta.",
];
const SOLUCION = [
  "Reserva tu porción por adelantado",
  "Porciones exactas, sin sobreventa",
  "Precio fijo por semana o mes",
  "Panel con ventas y métricas",
  "Comisión de 6 a 10 %",
];

/** Los dos lados del mostrador: sus problemas se conectan con líneas al sol del centro. */
export function DosLados() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-mostrador]", start: "top 75%" } });
        tl.from("[data-lado='izq'] [data-dolor]", {
          x: -60,
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: EASE.entrada,
        })
          .from(
            "[data-lado='der'] [data-dolor]",
            { x: 60, opacity: 0, stagger: 0.12, duration: 0.8, ease: EASE.entrada },
            "<",
          )
          .from(
            "[data-centro] [data-disco]",
            { scale: 0, svgOrigin: SOL_CENTRO, duration: 1, ease: "elastic.out(1, 0.5)" },
            "-=0.4",
          )
          .from(
            "[data-centro] [data-rayo]",
            { drawSVG: "50% 50%", opacity: 0, stagger: 0.05, duration: 0.5 },
            "<0.2",
          )
          .fromTo(
            "[data-conector]",
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 0.9, stagger: 0.06, ease: EASE.suave },
            "<",
          )
          .from(
            "[data-solucion]",
            { y: 30, opacity: 0, scale: 0.9, stagger: 0.08, duration: 0.7, ease: EASE.rebote },
            "-=0.3",
          );
        gsap.to("[data-centro] [data-rayos]", {
          rotation: 360,
          svgOrigin: SOL_CENTRO,
          duration: 40,
          ease: "none",
          repeat: -1,
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={styles.seccion} aria-labelledby="lados-titulo">
      <p className={styles.sobretitulo}>03 · El problema y la solución</p>
      <h2 id="lados-titulo" className={styles.tituloSeccion}>
        Dos lados del mismo mostrador, con el mismo problema a las 12.
      </h2>

      <div data-mostrador="" className={styles.mostrador}>
        <div data-lado="izq" className={styles.lado}>
          <h3>El oficinista</h3>
          {OFICINISTA.map((t) => (
            <p key={t} data-dolor="" className={styles.dolor}>
              {t}
            </p>
          ))}
        </div>

        <div data-centro="" className={styles.centro}>
          <svg viewBox="0 0 300 300" className={styles.conectores} aria-hidden="true">
            {[60, 150, 240].map((y) => (
              <path
                key={`i${y}`}
                data-conector=""
                d={`M0 ${y} C 90 ${y}, 80 150, 150 150`}
                fill="none"
                stroke="var(--tinta)"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
            ))}
            {[60, 150, 240].map((y) => (
              <path
                key={`d${y}`}
                data-conector=""
                d={`M300 ${y} C 210 ${y}, 220 150, 150 150`}
                fill="none"
                stroke="var(--tinta)"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
            ))}
          </svg>
          <Isotipo tamano={140} className={styles.solCentro} />
        </div>

        <div data-lado="der" className={styles.lado}>
          <h3>El restaurante</h3>
          {RESTAURANTE.map((t) => (
            <p key={t} data-dolor="" className={styles.dolor}>
              {t}
            </p>
          ))}
        </div>
      </div>

      <div className={styles.solucion}>
        <p className={styles.solucionTitulo}>mediodía conecta a los dos antes del mediodía:</p>
        <ul>
          {SOLUCION.map((s) => (
            <li key={s} data-solucion="">
              {s}
            </li>
          ))}
        </ul>
        <a className={styles.fuente} href={DATO_COMISIONES.url} target="_blank" rel="noreferrer">
          Comisiones de apps: {DATO_COMISIONES.fuente}
        </a>
      </div>
    </section>
  );
}
