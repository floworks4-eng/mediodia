"use client";

import { useRef } from "react";
import { DATOS_REALIDAD, type Dato } from "@/data/pitch";
import { EASE, gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import styles from "./pitch.module.css";

const formato = (d: Dato, n: number) =>
  `${d.prefijo ?? ""}${n.toLocaleString("es-BO", { minimumFractionDigits: d.decimales ?? 0, maximumFractionDigits: d.decimales ?? 0 })}${d.sufijo ?? ""}`;

/** Gráfico pequeño de cada dato: barra de porcentaje o comparación entre años. */
function MiniGrafico({ dato }: { dato: Dato }) {
  if (dato.id === "qr") {
    return (
      <div className={styles.miniBarras} aria-hidden="true">
        <span data-mini="" style={{ height: "43%" }}>
          <small>2024</small>
        </span>
        <span data-mini="" className={styles.miniSol} style={{ height: "100%" }}>
          <small>2025</small>
        </span>
      </div>
    );
  }
  if (dato.id === "almuerzo") {
    return (
      <div className={styles.miniPrecios} aria-hidden="true">
        <span data-mini="" style={{ width: "71%" }}>
          Bs 25
        </span>
        <span data-mini="" className={styles.miniSol} style={{ width: "100%" }}>
          Bs 35
        </span>
      </div>
    );
  }
  if (dato.id === "internet") {
    return (
      <div className={styles.miniPuntos} aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <i key={i} data-mini-punto="" className={i < 37 ? styles.puntoLleno : undefined} />
        ))}
      </div>
    );
  }
  return (
    <div className={styles.miniBarra} aria-hidden="true">
      <span data-mini="" style={{ width: `${Math.min(100, dato.valor)}%` }} />
    </div>
  );
}

export function Realidad() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const titulo = SplitText.create("[data-titulo-realidad]", { type: "words", mask: "words" });
        gsap.from(titulo.words, {
          yPercent: 110,
          stagger: 0.05,
          duration: 1,
          ease: EASE.entrada,
          scrollTrigger: { trigger: "[data-titulo-realidad]", start: "top 85%" },
        });

        gsap.utils.toArray<HTMLElement>("[data-dato]").forEach((tarjeta, i) => {
          const numero = tarjeta.querySelector<HTMLElement>("[data-numero]")!;
          const dato = DATOS_REALIDAD[i];
          const contador = { v: 0 };
          const tl = gsap.timeline({ scrollTrigger: { trigger: tarjeta, start: "top 85%" } });
          tl.fromTo(
            tarjeta,
            { clipPath: "inset(18% 6% 18% 6% round 28px)", y: 60, opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0% round 28px)",
              y: 0,
              opacity: 1,
              duration: 1.1,
              ease: EASE.entrada,
            },
          )
            .to(
              contador,
              {
                v: dato.valor,
                duration: 1.6,
                ease: "power3.out",
                onUpdate: () => (numero.textContent = formato(dato, contador.v)),
              },
              0.2,
            )
            .from(
              tarjeta.querySelectorAll("[data-mini]"),
              {
                scaleX: 0,
                scaleY: 0,
                transformOrigin: "0% 100%",
                stagger: 0.15,
                duration: 1,
                ease: EASE.suave,
              },
              0.4,
            )
            .from(
              tarjeta.querySelectorAll("[data-mini-punto]"),
              { scale: 0, stagger: { each: 0.02, from: "start" }, duration: 0.3, ease: "back.out(3)" },
              0.4,
            );
        });
        return () => titulo.revert();
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="datos" className={styles.seccion} aria-labelledby="realidad-titulo">
      <p className={styles.sobretitulo}>02 · La realidad</p>
      <h2 id="realidad-titulo" data-titulo-realidad="" className={styles.tituloSeccion}>
        Un problema de todos los días, con números que no se pueden ignorar.
      </h2>
      <div className={styles.bento}>
        {DATOS_REALIDAD.map((d) => (
          <article key={d.id} data-dato="" className={`${styles.dato} ${styles[`dato_${d.id}`] ?? ""}`}>
            <p className={`${styles.datoNumero} num`} data-numero="">
              {formato(d, d.valor)}
            </p>
            <h3>{d.titulo}</h3>
            <MiniGrafico dato={d} />
            <p className={styles.datoDetalle}>{d.detalle}</p>
            <a className={styles.fuente} href={d.url} target="_blank" rel="noreferrer">
              Fuente: {d.fuente}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
