"use client";

import { useRef } from "react";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { SOL_CENTRO } from "@/components/marca/Isotipo";
import styles from "./pitch.module.css";

const PASOS = [
  {
    titulo: "¿Por qué mediodía?",
    texto: "Es el instante en que el sol llega a lo más alto del cielo. El punto más alto del día.",
  },
  {
    titulo: "Y es la hora del almuerzo.",
    texto:
      "A las 12, quien trabaja fuera se pregunta dónde va a comer, y quien cocina, si le alcanzará lo que preparó.",
  },
  {
    titulo: "Nació de una contradicción.",
    texto:
      "A la una de la tarde hay oficinistas haciendo fila por un plato que ya se acabó, y comedores que ese mismo día botan sopa porque cocinaron de más. Faltaba algo que los conecte antes de las 12.",
  },
  {
    titulo: "Por eso el logo es ese sol.",
    texto:
      "Un punto amarillo en lo más alto: el momento que queremos resolver, todos los días, para los dos lados del mostrador.",
  },
];

const ARCO = "M60 300 A240 240 0 0 1 540 300";

/**
 * Sección fija: con el scroll, el sol recorre el cielo de las 06:00 a las 12:00
 * y cada frase reemplaza a la anterior. Al llegar al cénit aparece la palabra.
 */
export function PorQueMediodia() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const hora = raiz.current!.querySelector<HTMLElement>("[data-hora]")!;
      const escribirHora = (p: number) => {
        const minutos = 6 * 60 + Math.round(p * 6 * 60);
        hora.textContent = `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
      };

      // Sin animación, el sol queda ya en lo más alto.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-sol-cielo]", {
          motionPath: { path: "[data-arco]", align: "[data-arco]", alignOrigin: [0.5, 0.5], end: 0.5 },
        });
        escribirHora(1);
      });

      mm.add(`(min-width: 900px) and ${MOVIMIENTO_COMPLETO}`, () => {
        const pasos = gsap.utils.toArray<HTMLElement>("[data-paso]");
        gsap.set(pasos.slice(1), { autoAlpha: 0, y: 40 });
        const progreso = { p: 0 };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: raiz.current, start: "top top", end: "+=300%", scrub: 0.8, pin: true },
        });
        tl.to(
          "[data-sol-cielo]",
          {
            motionPath: {
              path: "[data-arco]",
              align: "[data-arco]",
              alignOrigin: [0.5, 0.5],
              start: 0,
              end: 0.5,
            },
            duration: 3,
          },
          0,
        )
          .to("[data-arco-luz]", { drawSVG: "0% 50%", duration: 3 }, 0)
          .to(progreso, { p: 1, duration: 3, onUpdate: () => escribirHora(progreso.p) }, 0)
          .to("[data-sol-cielo] [data-rayos]", { rotation: 270, svgOrigin: SOL_CENTRO, duration: 3 }, 0)
          .fromTo("[data-cielo]", { "--calor": 0 }, { "--calor": 1, duration: 3 }, 0)
          .from("[data-palabra-cenit]", { y: 30, opacity: 0, duration: 0.5, ease: EASE.entrada }, 2.6);
        pasos.forEach((paso, i) => {
          if (i === 0) return;
          const t = (i * 3) / pasos.length;
          tl.to(pasos[i - 1], { autoAlpha: 0, y: -40, duration: 0.3, ease: "power2.in" }, t - 0.25).to(
            paso,
            { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
            t,
          );
        });
      });

      mm.add(`(max-width: 899px) and ${MOVIMIENTO_COMPLETO}`, () => {
        gsap.to("[data-sol-cielo]", {
          motionPath: {
            path: "[data-arco]",
            align: "[data-arco]",
            alignOrigin: [0.5, 0.5],
            start: 0,
            end: 0.5,
          },
          ease: "none",
          scrollTrigger: {
            trigger: "[data-cielo]",
            start: "top 80%",
            end: "bottom 30%",
            scrub: 0.8,
            onUpdate: (s) => escribirHora(s.progress),
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-paso]").forEach((p) => {
          gsap.from(p, { y: 40, opacity: 0, duration: 0.9, scrollTrigger: { trigger: p, start: "top 85%" } });
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="por-que" className={styles.porQue} aria-labelledby="por-que-titulo">
      <div className={styles.porQueInterior}>
        <div data-cielo="" className={styles.cielo} aria-hidden="true">
          <svg viewBox="0 0 600 340" className={styles.cieloSvg}>
            <path
              data-arco=""
              d={ARCO}
              fill="none"
              stroke="rgb(17 17 17 / 0.12)"
              strokeWidth="2"
              strokeDasharray="3 9"
              strokeLinecap="round"
            />
            <path
              data-arco-luz=""
              d={ARCO}
              fill="none"
              stroke="var(--sol)"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ strokeDasharray: "0 2000" }}
            />
            <line x1="20" y1="300" x2="580" y2="300" stroke="var(--tinta)" strokeWidth="2" />
            {/* Cerros: el Illimani estilizado sobre el horizonte */}
            <path
              d="M20 300 L120 250 L170 272 L250 214 L300 246 L350 206 L420 262 L470 240 L580 300 Z"
              fill="rgb(17 17 17 / 0.06)"
            />
            <text x="60" y="328" textAnchor="middle" className={styles.horaEje}>
              06:00
            </text>
            <text x="540" y="328" textAnchor="middle" className={styles.horaEje}>
              18:00
            </text>
            <g data-sol-cielo="">
              <svg x="-34" y="-34" width="68" height="68" viewBox="0 0 120 120" overflow="visible">
                <g data-rayos="" stroke="var(--tinta)" strokeWidth="6.5" strokeLinecap="round">
                  {Array.from({ length: 8 }, (_, i) => {
                    const a = (i * Math.PI) / 4;
                    return (
                      <line
                        key={i}
                        x1={(60 + Math.cos(a) * 36).toFixed(2)}
                        y1={(60 + Math.sin(a) * 36).toFixed(2)}
                        x2={(60 + Math.cos(a) * 52).toFixed(2)}
                        y2={(60 + Math.sin(a) * 52).toFixed(2)}
                      />
                    );
                  })}
                </g>
                <circle cx="60" cy="60" r="24" fill="var(--sol)" stroke="var(--tinta)" strokeWidth="3.5" />
              </svg>
            </g>
          </svg>
          <div className={styles.horaGrande}>
            <span data-hora="" className="num">
              06:00
            </span>
            <span data-palabra-cenit="" className={styles.palabraCenit}>
              mediodía
            </span>
          </div>
        </div>

        <div className={styles.pasos}>
          <p className={styles.sobretitulo} id="por-que-titulo">
            01 · El nombre
          </p>
          <div className={styles.pilaPasos}>
            {PASOS.map((p) => (
              <article key={p.titulo} data-paso="" className={styles.paso}>
                <h2>{p.titulo}</h2>
                <p>{p.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
