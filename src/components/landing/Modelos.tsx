"use client";

import Link from "next/link";
import { useRef } from "react";
import { ahorro, precioPase, precioPorAlmuerzo } from "@/domain/precios";
import { bs } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import styles from "./landing.module.css";

const BASE = 30;

const MODELOS = [
  {
    id: "dia",
    nombre: "Pedido suelto",
    precio: BASE,
    unidad: "por almuerzo",
    detalle: "Para el día que decides a último momento.",
    puntos: ["Elige plato y hora", "Recoge o pide entrega", "Sin compromiso"],
    dias: 1,
  },
  {
    id: "semanal",
    nombre: "Pase semanal",
    precio: precioPase(BASE, "semanal"),
    unidad: "5 almuerzos, lunes a viernes",
    detalle: `${bs(precioPorAlmuerzo(BASE, "semanal"))} por almuerzo · ahorras ${bs(ahorro(BASE, "semanal"))}`,
    puntos: ["Tu porción reservada cada día", "Cambia el plato hasta las 10:30", "Salta un día si no vas"],
    dias: 5,
    destacado: true,
  },
  {
    id: "mensual",
    nombre: "Suscripción mensual",
    precio: precioPase(BASE, "mensual"),
    unidad: "20 almuerzos, 4 semanas",
    detalle: `${bs(precioPorAlmuerzo(BASE, "mensual"))} por almuerzo · precio fijo todo el mes`,
    puntos: ["El mejor precio por almuerzo", "Precio congelado al contratar", "Se revisa al renovar"],
    dias: 20,
  },
];

/** Tres formas de comprar: tarjetas que entran escalonadas, precios que cuentan y días que se llenan. */
export function Modelos() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const titulo = SplitText.create("[data-titulo-modelos]", { type: "words", mask: "words" });
        gsap.from(titulo.words, {
          yPercent: 100,
          stagger: 0.05,
          duration: 1,
          scrollTrigger: { trigger: "[data-titulo-modelos]", start: "top 85%" },
        });

        const tarjetas = gsap.utils.toArray<HTMLElement>("[data-modelo]");
        const limpiar: (() => void)[] = [];
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-grilla]", start: "top 78%" } });
        tl.from(tarjetas, {
          y: 90,
          opacity: 0,
          rotateX: -18,
          transformOrigin: "50% 100%",
          stagger: 0.12,
          duration: 1.1,
          ease: EASE.entrada,
        });

        tarjetas.forEach((t, i) => {
          const precio = t.querySelector<HTMLElement>("[data-precio]")!;
          const meta = Number(precio.dataset.precio);
          const obj = { v: 0 };
          tl.to(
            obj,
            {
              v: meta,
              duration: 1.2,
              ease: "power3.out",
              onUpdate: () => (precio.textContent = bs(Math.round(obj.v))),
            },
            0.3 + i * 0.12,
          );
          tl.from(
            t.querySelectorAll("[data-dia]"),
            {
              scale: 0,
              opacity: 0,
              stagger: { each: 0.03, from: "start" },
              duration: 0.4,
              ease: EASE.rebote,
            },
            0.6 + i * 0.12,
          );

          // inclinación 3D según el mouse
          const rx = gsap.quickTo(t, "rotationX", { duration: 0.5, ease: "power3.out" });
          const ry = gsap.quickTo(t, "rotationY", { duration: 0.5, ease: "power3.out" });
          const mover = (e: PointerEvent) => {
            const r = t.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 10);
            rx(((e.clientY - r.top) / r.height - 0.5) * -10);
          };
          const salir = () => {
            rx(0);
            ry(0);
          };
          t.addEventListener("pointermove", mover);
          t.addEventListener("pointerleave", salir);
          limpiar.push(() => {
            t.removeEventListener("pointermove", mover);
            t.removeEventListener("pointerleave", salir);
          });
        });
        return () => {
          titulo.revert();
          limpiar.forEach((f) => f());
        };
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="modelos" className={styles.seccion} aria-labelledby="modelos-titulo">
      <p className={styles.etiqueta}>05 · Tres formas de almorzar</p>
      <h2 id="modelos-titulo" data-titulo-modelos="" className={styles.tituloSeccion}>
        Paga por día. Ahorra por semana. Congela el precio del mes.
      </h2>
      <div data-grilla="" className={styles.grillaModelos}>
        {MODELOS.map((m) => (
          <article
            key={m.id}
            data-modelo=""
            className={`${styles.modelo} ${m.destacado ? styles.modeloDestacado : ""}`}
          >
            {m.destacado && <span className={styles.insignia}>El favorito</span>}
            <h3>{m.nombre}</h3>
            <p className={styles.precio}>
              <span data-precio={m.precio} className="num">
                {bs(m.precio)}
              </span>
            </p>
            <p className={styles.unidad}>{m.unidad}</p>
            <div className={styles.dias} data-cantidad={m.dias} aria-hidden="true">
              {Array.from({ length: m.dias }, (_, i) => (
                <span key={i} data-dia="" />
              ))}
            </div>
            <p className={styles.detalle}>{m.detalle}</p>
            <ul className={styles.puntos}>
              {m.puntos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link href="/app" className={`btn ${m.destacado ? "btn-primario" : "btn-borde"}`}>
              {m.id === "dia" ? "Pedir hoy" : "Elegir restaurante"}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
