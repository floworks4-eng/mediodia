"use client";

import { useRef } from "react";
import { DATOS_REALIDAD } from "@/data/pitch";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import styles from "./pitch.module.css";

const inflacion = DATOS_REALIDAD.find((d) => d.id === "inflacion")!;

const RAZONES = [
  {
    numero: "Bs 30",
    titulo: "Precio de un almuerzo completo hoy",
    texto:
      "Sopa, segundo y refresco en un restaurante de oficina. No inventamos un precio: usamos el que la gente ya paga.",
  },
  {
    numero: "−10 %",
    titulo: "Pase semanal: Bs 27 por almuerzo",
    texto:
      "El restaurante cobra 5 almuerzos por adelantado y cocina lo justo. Ese ahorro lo comparte con el cliente.",
  },
  {
    numero: "−15 %",
    titulo: "Mensual: precio fijo, revisado al renovar",
    texto: `Con ${inflacion.valor.toLocaleString("es-BO")} % de inflación, congelar el precio un mes protege al cliente; revisarlo al renovar protege al restaurante.`,
  },
  {
    numero: "6–10 %",
    titulo: "Comisión más baja que una app de delivery",
    texto:
      "No tenemos repartidores que pagar: el cliente recoge o el restaurante entrega. Por eso podemos cobrar menos.",
  },
];

/** "¿Por qué estos precios?": las razones de cada precio. La comparación de comisiones vive en la calculadora. */
export function Precios() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        gsap.from("[data-razon]", {
          y: 50,
          opacity: 0,
          rotateX: -15,
          stagger: 0.1,
          duration: 1,
          ease: EASE.entrada,
          scrollTrigger: { trigger: "[data-razones]", start: "top 80%" },
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="precios" className={styles.seccion} aria-labelledby="precios-titulo">
      <p className={styles.sobretitulo}>06 · Por qué estos precios</p>
      <h2 id="precios-titulo" className={styles.tituloSeccion}>
        Cada precio tiene una razón.
      </h2>

      <div data-razones="" className={styles.razones}>
        {RAZONES.map((r) => (
          <article key={r.titulo} data-razon="" className={styles.razon}>
            <span className={`${styles.razonNumero} num`}>{r.numero}</span>
            <h3>{r.titulo}</h3>
            <p>{r.texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
