"use client";

import { useRef } from "react";
import { gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import styles from "./landing.module.css";

const ESCENAS = [
  {
    hora: "12:30",
    texto: "La fila da la vuelta a la esquina.",
    detalle: "Media hora de tu almuerzo se va esperando.",
  },
  { hora: "13:05", texto: "El pique macho ya se acabó.", detalle: "Llegaste tarde y te toca lo que quede." },
  {
    hora: "13:40",
    texto: "Mañana, la misma pregunta.",
    detalle: "¿Qué almuerzo hoy? ¿Dónde? ¿Habrá todavía?",
  },
];

/**
 * Sección fija (pin) en escritorio: el reloj avanza con el scroll y cada
 * frase reemplaza a la anterior. En móvil, las escenas se apilan.
 */
export function Problema() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`(min-width: 900px) and ${MOVIMIENTO_COMPLETO}`, () => {
        const escenas = gsap.utils.toArray<HTMLElement>("[data-escena]");
        const horas = gsap.utils.toArray<HTMLElement>("[data-hora]");
        gsap.set(escenas.slice(1), { autoAlpha: 0, yPercent: 40 });
        gsap.set(horas.slice(1), { autoAlpha: 0, yPercent: 60 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: raiz.current, start: "top top", end: "+=220%", scrub: 0.7, pin: true },
        });
        tl.to("[data-minutero]", { rotation: 360 * 1.2, duration: 3, ease: "none" }, 0)
          .to("[data-horario]", { rotation: 40, duration: 3, ease: "none" }, 0)
          .to("[data-progreso]", { strokeDashoffset: 0, duration: 3, ease: "none" }, 0);
        escenas.forEach((esc, i) => {
          if (i === 0) return;
          const t = i * 1;
          tl.to(escenas[i - 1], { autoAlpha: 0, yPercent: -40, duration: 0.4 }, t - 0.2)
            .to(horas[i - 1], { autoAlpha: 0, yPercent: -60, duration: 0.4 }, t - 0.2)
            .to(esc, { autoAlpha: 1, yPercent: 0, duration: 0.4 }, t)
            .to(horas[i], { autoAlpha: 1, yPercent: 0, duration: 0.4 }, t);
        });
      });

      mm.add(`(max-width: 899px) and ${MOVIMIENTO_COMPLETO}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-escena]").forEach((esc) => {
          gsap.from(esc, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            scrollTrigger: { trigger: esc, start: "top 85%" },
          });
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={styles.problema} aria-labelledby="problema-titulo">
      <div className={styles.problemaInterior}>
        <div className={styles.reloj} aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="92" fill="var(--blanco)" stroke="var(--linea)" strokeWidth="2" />
            <circle
              data-progreso=""
              cx="100"
              cy="100"
              r="92"
              fill="none"
              stroke="var(--sol)"
              strokeWidth="5"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              transform="rotate(-90 100 100)"
            />
            {Array.from({ length: 12 }, (_, i) => (
              <line
                key={i}
                x1="100"
                y1="16"
                x2="100"
                y2={i % 3 === 0 ? 30 : 24}
                stroke="var(--tinta)"
                strokeWidth={i % 3 === 0 ? 3 : 1.5}
                strokeLinecap="round"
                transform={`rotate(${i * 30} 100 100)`}
              />
            ))}
            <line
              data-horario=""
              x1="100"
              y1="100"
              x2="100"
              y2="58"
              stroke="var(--tinta)"
              strokeWidth="6"
              strokeLinecap="round"
              style={{ transformOrigin: "100px 100px", transformBox: "view-box", transform: "rotate(15deg)" }}
            />
            <line
              data-minutero=""
              x1="100"
              y1="100"
              x2="100"
              y2="34"
              stroke="var(--tinta)"
              strokeWidth="4"
              strokeLinecap="round"
              style={{
                transformOrigin: "100px 100px",
                transformBox: "view-box",
                transform: "rotate(180deg)",
              }}
            />
            <circle cx="100" cy="100" r="7" fill="var(--sol)" stroke="var(--tinta)" strokeWidth="2.5" />
          </svg>
          <div className={styles.horas}>
            {ESCENAS.map((e) => (
              <span key={e.hora} data-hora="" className="num">
                {e.hora}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.escenas}>
          <p className={styles.etiqueta} id="problema-titulo">
            El problema
          </p>
          <div className={styles.escenasPila}>
            {ESCENAS.map((e) => (
              <div key={e.hora} data-escena="" className={styles.escena}>
                <span className={`${styles.escenaHora} num`}>{e.hora}</span>
                <h2>{e.texto}</h2>
                <p>{e.detalle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
