"use client";

import { useRef } from "react";
import { DATOS_REALIDAD } from "@/data/pitch";
import { recibeRestaurante } from "@/domain/proyeccion";
import { precioPorAlmuerzo } from "@/domain/precios";
import { bs } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import styles from "./pitch.module.css";

const BASE = 30;
const FILAS = [
  { quien: "App de delivery", nota: "comisión 30 %", precio: BASE, comision: 0.3, nuestra: false },
  { quien: "App de delivery", nota: "comisión 15 %", precio: BASE, comision: 0.15, nuestra: false },
  { quien: "mediodía · pedido suelto", nota: "comisión 10 %", precio: BASE, comision: 0.1, nuestra: true },
  {
    quien: "mediodía · pase semanal",
    nota: "comisión 8 %, cobrado por adelantado",
    precio: precioPorAlmuerzo(BASE, "semanal"),
    comision: 0.08,
    nuestra: true,
  },
  {
    quien: "mediodía · mensual",
    nota: "comisión 6 %, 20 almuerzos seguros",
    precio: precioPorAlmuerzo(BASE, "mensual"),
    comision: 0.06,
    nuestra: true,
  },
];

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

/** "¿Por qué estos precios?": barras de cuánto le queda al restaurante y las razones de cada precio. */
export function Precios() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-barras-precio]", start: "top 75%" } });
        tl.from("[data-fila-precio]", { x: -40, opacity: 0, stagger: 0.1, duration: 0.7, ease: EASE.entrada })
          .from(
            "[data-recibe]",
            { scaleX: 0, transformOrigin: "0 50%", stagger: 0.12, duration: 1.1, ease: EASE.suave },
            0.2,
          )
          .from(
            "[data-comision]",
            { scaleX: 0, transformOrigin: "0 50%", stagger: 0.12, duration: 0.6, ease: EASE.suave },
            0.9,
          );

        gsap.utils.toArray<HTMLElement>("[data-monto]").forEach((el) => {
          const meta = Number(el.dataset.monto);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: meta,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
            onUpdate: () => (el.textContent = bs(Math.round(obj.v * 100) / 100)),
          });
        });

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
      <p className={styles.sobretitulo}>05 · Por qué estos precios</p>
      <h2 id="precios-titulo" className={styles.tituloSeccion}>
        De cada almuerzo, ¿cuánto le queda al restaurante?
      </h2>

      <div data-barras-precio="" className={styles.barrasPrecio}>
        {FILAS.map((f) => {
          const recibe = recibeRestaurante(f.precio, f.comision);
          return (
            <div
              key={f.quien + f.nota}
              data-fila-precio=""
              className={`${styles.filaPrecio} ${f.nuestra ? styles.filaNuestra : ""}`}
            >
              <div className={styles.filaPrecioTexto}>
                <strong>{f.quien}</strong>
                <small>
                  {f.nota} · el cliente paga {bs(f.precio)}
                </small>
              </div>
              <div className={styles.pista}>
                <span
                  data-recibe=""
                  className={styles.recibe}
                  style={{ width: `${(recibe / BASE) * 100}%` }}
                />
                <span
                  data-comision=""
                  className={styles.comision}
                  style={{ width: `${((f.precio - recibe) / BASE) * 100}%` }}
                />
              </div>
              <strong data-monto={recibe} className={`${styles.monto} num`}>
                {bs(recibe)}
              </strong>
            </div>
          );
        })}
        <p className={styles.leyendaPrecio}>
          <i className={styles.recibe} /> Lo que recibe el restaurante <i className={styles.comision} />{" "}
          Comisión
        </p>
      </div>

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
