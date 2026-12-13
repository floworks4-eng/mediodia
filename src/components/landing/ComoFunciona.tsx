"use client";

import { useRef } from "react";
import { gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { Isotipo, SOL_CENTRO } from "@/components/marca/Isotipo";
import styles from "./landing.module.css";

const PASOS = [
  {
    n: "01",
    titulo: "Elige tu restaurante",
    texto: "Mira los restaurantes cerca de tu oficina, con su carta, precios y porciones disponibles.",
  },
  {
    n: "02",
    titulo: "Reserva antes de las 10:30",
    texto: "Pide para hoy o activa tu pase. Puedes cambiar el plato hasta la hora límite.",
  },
  {
    n: "03",
    titulo: "Cocinan lo justo",
    texto: "El restaurante ve cuántas porciones preparar. Nada se agota en tu cara.",
  },
  { n: "04", titulo: "Recoge sin fila", texto: "A las 12:30 tu almuerzo está listo, o llega a tu oficina." },
];

/**
 * En escritorio la sección se fija y los pasos avanzan en horizontal; un sol
 * recorre la línea de progreso, del amanecer al mediodía. En móvil es vertical.
 */
export function ComoFunciona() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(`(min-width: 900px) and ${MOVIMIENTO_COMPLETO}`, () => {
        const pista = raiz.current!.querySelector<HTMLElement>("[data-pista]")!;
        const distancia = () => pista.scrollWidth - window.innerWidth + 96;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: raiz.current,
            start: "top top",
            end: () => `+=${distancia()}`,
            scrub: 0.8,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        tl.to(pista, { x: () => -distancia(), ease: "none" }, 0)
          .fromTo("[data-linea]", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
          .fromTo("[data-sol-viaje]", { left: "0%", y: 0 }, { left: "100%", ease: "none" }, 0)
          .to("[data-sol-viaje] [data-rayos]", { rotation: 540, svgOrigin: SOL_CENTRO, ease: "none" }, 0);

        gsap.utils.toArray<HTMLElement>("[data-paso]").forEach((paso) => {
          gsap.from(paso.querySelectorAll("[data-entra]"), {
            y: 50,
            opacity: 0,
            stagger: 0.08,
            scrollTrigger: {
              trigger: paso,
              containerAnimation: tl,
              start: "left 75%",
              toggleActions: "play none none reverse",
            },
          });
        });
      });

      mm.add(`(max-width: 899px) and ${MOVIMIENTO_COMPLETO}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-paso]").forEach((paso) => {
          gsap.from(paso, {
            y: 50,
            opacity: 0,
            duration: 0.9,
            scrollTrigger: { trigger: paso, start: "top 85%" },
          });
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="como-funciona" className={styles.como} aria-labelledby="como-titulo">
      <div className={styles.comoCabecera}>
        <p className={styles.etiqueta}>04 · Cómo funciona</p>
        <h2 id="como-titulo" className={styles.tituloSeccion}>
          De las 9:00 a las 12:30, sin pensar en el almuerzo.
        </h2>
        <div className={styles.progreso} aria-hidden="true">
          <span data-linea="" className={styles.progresoLinea} />
          <span data-sol-viaje="" className={styles.solViaje}>
            <Isotipo tamano={34} />
          </span>
        </div>
      </div>
      <div data-pista="" className={styles.pista}>
        {PASOS.map((p) => (
          <article key={p.n} data-paso="" className={styles.paso}>
            <span data-entra="" className={`${styles.pasoNumero} num`}>
              {p.n}
            </span>
            <h3 data-entra="">{p.titulo}</h3>
            <p data-entra="">{p.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
