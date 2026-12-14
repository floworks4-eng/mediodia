"use client";

import { useRef } from "react";
import { DATO_MERCADO } from "@/data/pitch";
import { anioDeEquilibrio, COMISION_PROMEDIO, PLAN_PRO_BS_MES, proyectar } from "@/domain/proyeccion";
import { bs } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { Isotipo } from "@/components/marca/Isotipo";
import styles from "./pitch.module.css";

const ANIOS = proyectar();
const EQUILIBRIO = anioDeEquilibrio(ANIOS);
const MAXIMO = Math.max(...ANIOS.map((a) => Math.max(a.ingresosBs, a.costosBs)));

const millones = (n: number) =>
  n >= 1_000_000
    ? `Bs ${(n / 1_000_000).toLocaleString("es-BO", { maximumFractionDigits: 1 })} M`
    : `Bs ${Math.round(n / 1000).toLocaleString("es-BO")} mil`;

const FUENTES_INGRESO = [
  { anio: 2027, nombre: "Comisión por pedido", detalle: "10 % del pedido suelto" },
  { anio: 2027, nombre: "Pases semanal y mensual", detalle: "8 % y 6 %, cobrados por adelantado" },
  {
    anio: 2028,
    nombre: "Plan Negocio Pro",
    detalle: `${bs(PLAN_PRO_BS_MES)} al mes, opcional: varios locales y reportes avanzados`,
  },
  { anio: 2028, nombre: "Convenios con empresas", detalle: "La empresa paga el almuerzo de su personal" },
  { anio: 2029, nombre: "Nuevas ciudades", detalle: "El Alto y Santa Cruz con el mismo modelo" },
];

/** "¿Cuándo genera ingresos?": barras de ingresos y costos por año, con el punto de equilibrio. */
export function Ingresos() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-grafico-ingresos]", start: "top 70%" } });
        tl.from("[data-columna-anio]", { y: 30, opacity: 0, stagger: 0.1, duration: 0.6, ease: EASE.entrada })
          .from(
            "[data-barra-costo]",
            { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.12, duration: 1, ease: EASE.suave },
            0.2,
          )
          .from(
            "[data-barra-ingreso]",
            { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.12, duration: 1.2, ease: EASE.suave },
            0.4,
          )
          .from("[data-equilibrio]", { y: -80, opacity: 0, duration: 1, ease: "bounce.out" }, "-=0.4")
          .to(
            "[data-equilibrio] [data-rayos]",
            { rotation: 180, svgOrigin: "60 60", duration: 2, ease: EASE.suave },
            "<",
          );

        gsap.utils.toArray<HTMLElement>("[data-cifra]").forEach((el) => {
          const meta = Number(el.dataset.cifra);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: meta,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => (el.textContent = millones(obj.v)),
          });
        });

        gsap.from("[data-fuente-ingreso]", {
          x: -30,
          opacity: 0,
          stagger: 0.08,
          duration: 0.7,
          ease: EASE.entrada,
          scrollTrigger: { trigger: "[data-fuentes-ingreso]", start: "top 80%" },
        });
      });
    },
    { scope: raiz },
  );

  const ultimo = ANIOS[ANIOS.length - 1];

  return (
    <section ref={raiz} id="ingresos" className={styles.seccion} aria-labelledby="ingresos-titulo">
      <p className={styles.sobretitulo}>08 · Modelo de negocio</p>
      <h2 id="ingresos-titulo" className={styles.tituloSeccion}>
        Ingresos desde el primer año. Rentable en {EQUILIBRIO}.
      </h2>

      <div className={styles.oportunidad}>
        <p>
          <strong className="num">USD {DATO_MERCADO.valor.toLocaleString("es-BO")} mil millones</strong>{" "}
          {DATO_MERCADO.texto.replace(/^mil millones de dólares /, "")}.{" "}
          <a className={styles.fuente} href={DATO_MERCADO.url} target="_blank" rel="noreferrer">
            {DATO_MERCADO.fuente}
          </a>
        </p>
        <p>
          En La Paz, <strong>nadie ofrece un pase semanal de almuerzo</strong> en una app (búsqueda del
          equipo, dic. 2026).
        </p>
      </div>

      <div data-grafico-ingresos="" className={styles.graficoIngresos}>
        {ANIOS.map((a) => (
          <div key={a.anio} data-columna-anio="" className={styles.columnaAnio}>
            <div className={styles.barrasAnio}>
              {a.anio === EQUILIBRIO && (
                <div
                  data-equilibrio=""
                  className={styles.equilibrio}
                  style={{ bottom: `calc(${(Math.max(a.ingresosBs, a.costosBs) / MAXIMO) * 100}% + 12px)` }}
                >
                  <Isotipo tamano={44} />
                  <span>Punto de equilibrio</span>
                </div>
              )}
              <span
                data-barra-costo=""
                className={styles.barraCosto}
                style={{ height: `${(a.costosBs / MAXIMO) * 100}%` }}
              />
              <span
                data-barra-ingreso=""
                className={styles.barraIngreso}
                style={{ height: `${(a.ingresosBs / MAXIMO) * 100}%` }}
              />
            </div>
            <strong className={styles.anio}>{a.anio}</strong>
            <small>{a.etapa}</small>
            <span className={`${styles.cifra} num`} data-cifra={a.ingresosBs}>
              {millones(a.ingresosBs)}
            </span>
            <small className={a.resultadoBs >= 0 ? styles.positivo : styles.negativo}>
              {a.resultadoBs >= 0 ? "+" : "−"}
              {millones(Math.abs(a.resultadoBs))} resultado
            </small>
          </div>
        ))}
      </div>
      <p className={styles.leyendaPrecio}>
        <i className={styles.barraIngresoMuestra} /> Ingresos de mediodía{" "}
        <i className={styles.barraCostoMuestra} /> Costos (equipo, servidores, marketing)
      </p>

      <div className={styles.ingresosPie}>
        <div data-fuentes-ingreso="" className={styles.fuentesIngreso}>
          <h3>Cuándo empieza cada ingreso</h3>
          <ul>
            {FUENTES_INGRESO.map((f) => (
              <li key={f.nombre} data-fuente-ingreso="">
                <span className={styles.anioChip}>{f.anio}</span>
                <span>
                  <strong>{f.nombre}</strong>
                  <small>{f.detalle}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.supuestos}>
          <h3>Supuestos del modelo</h3>
          <ul>
            <li>Almuerzo promedio de Bs 30 y 240 días hábiles al año.</li>
            <li>
              Mezcla de compras: 50 % suelto, 35 % semanal, 15 % mensual → comisión promedio{" "}
              {(COMISION_PROMEDIO * 100).toLocaleString("es-BO", { maximumFractionDigits: 1 })} %.
            </li>
            <li>
              De 20 restaurantes y 12 almuerzos diarios en 2027 a {ultimo.restaurantes} restaurantes y{" "}
              {ultimo.almuerzosDia} almuerzos diarios en 2030.
            </li>
            <li>
              Es una proyección del equipo, no un resultado. Cada número se puede recalcular en el código.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
