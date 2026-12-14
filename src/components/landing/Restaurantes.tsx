"use client";

import Link from "next/link";
import { useRef } from "react";
import { SOFTWARE_RESTAURANTES } from "@/data/pitch";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { Calculadora } from "./Calculadora";
import styles from "./landing.module.css";

const LINEAS = [
  { plato: "Silpancho", sueltos: 14, pases: 9 },
  { plato: "Ají de fideo", sueltos: 8, pases: 6 },
  { plato: "Pollo al horno", sueltos: 7, pases: 4 },
];
const MAXIMO = 25;
const TOTAL = LINEAS.reduce((s, l) => s + l.sueltos + l.pases, 0);

const GANANCIAS = [
  {
    titulo: "Demanda anticipada.",
    texto: "Los pases muestran cuántas porciones ya están vendidas toda la semana.",
  },
  { titulo: "Menos comida botada.", texto: "Cocinas según los pedidos confirmados, no según la corazonada." },
  { titulo: "Cobro por adelantado.", texto: "El pase semanal y el mensual se pagan antes de cocinar." },
  {
    titulo: "Cero sobreventa.",
    texto: "Cada porción se descuenta una sola vez, aunque dos personas pidan a la vez.",
  },
];

const MODULOS = [
  {
    href: "/negocio/pedidos",
    titulo: "Pedidos en vivo",
    texto: "Aceptar, preparar y entregar desde un tablero.",
  },
  {
    href: "/negocio/carta",
    titulo: "Carta y stock",
    texto: "Precios, porciones y platos agotados al instante.",
  },
  {
    href: "/negocio/clientes",
    titulo: "Clientes y pases",
    texto: "Quién compra, cuánto gasta y qué pidió hoy.",
  },
  {
    href: "/negocio/finanzas",
    titulo: "Finanzas y cierre",
    texto: "Ventas, comisión, neto y cierre del día en CSV.",
  },
  { href: "/negocio", titulo: "Métricas", texto: "Ventas por hora, lo más pedido y comparación semanal." },
];

/** Sección oscura para restaurantes: la tarjeta crece hasta ocupar la pantalla y el panel se "llena". */
export function Restaurantes() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        gsap.fromTo(
          "[data-lienzo]",
          { scale: 0.9, borderRadius: 48 },
          {
            scale: 1,
            borderRadius: 0,
            ease: "none",
            scrollTrigger: { trigger: raiz.current, start: "top bottom", end: "top 20%", scrub: true },
          },
        );

        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-panel]", start: "top 75%" } });
        const contador = { v: 0 };
        const total = raiz.current!.querySelector("[data-total]")!;
        tl.from("[data-panel]", { y: 80, opacity: 0, rotate: 2, duration: 1.1, ease: EASE.entrada })
          .to(
            contador,
            {
              v: TOTAL,
              duration: 1.4,
              ease: "power3.out",
              onUpdate: () => (total.textContent = String(Math.round(contador.v))),
            },
            0.3,
          )
          .from(
            "[data-barra]",
            { scaleX: 0, transformOrigin: "left center", stagger: 0.08, duration: 1, ease: EASE.suave },
            0.4,
          )
          .from("[data-fila]", { x: 30, opacity: 0, stagger: 0.12, duration: 0.6 }, 0.7)
          .from("[data-check]", { scale: 0, rotate: -90, duration: 0.6, ease: EASE.rebote }, 1.3);

        gsap.from("[data-modulo]", {
          y: 40,
          opacity: 0,
          stagger: 0.09,
          duration: 0.8,
          ease: EASE.entrada,
          scrollTrigger: { trigger: "[data-modulos]", start: "top 80%" },
        });
        gsap.from("[data-valor]", {
          y: 40,
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: EASE.entrada,
          scrollTrigger: { trigger: "[data-valores]", start: "top 80%" },
        });

        gsap.from("[data-beneficio]", {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.9,
          scrollTrigger: { trigger: "[data-beneficios]", start: "top 80%" },
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} id="restaurantes" className={styles.restaurantes} aria-labelledby="rest-titulo">
      <div data-lienzo="" className={styles.lienzoOscuro}>
        <div className={styles.restInterior}>
          <div>
            <p className={`${styles.etiqueta} ${styles.etiquetaOscura}`}>07 · Para restaurantes</p>
            <h2 id="rest-titulo" className={styles.tituloSeccion}>
              Sabe a las 10:30 cuánto cocinar.{" "}
              <span className={styles.gris}>No a las 13:30 cuánto botar.</span>
            </h2>
            <p className={styles.subtituloRest}>Lo que gana tu restaurante</p>
            <ul data-beneficios="" className={styles.beneficios}>
              {GANANCIAS.map((g) => (
                <li key={g.titulo} data-beneficio="">
                  <strong>{g.titulo}</strong> {g.texto}
                </li>
              ))}
            </ul>
          </div>

          <div data-panel="" className={styles.panelMock} aria-hidden="true">
            <div className={styles.panelCabecera}>
              <span>Cocinar hoy</span>
              <span className="pastilla" data-estado="confirmado">
                En vivo
              </span>
            </div>
            <p className={styles.panelTotal}>
              <span data-total="" className="num">
                {TOTAL}
              </span>{" "}
              <small>porciones</small>
            </p>
            {LINEAS.map((l) => (
              <div key={l.plato} className={styles.panelLinea}>
                <span>{l.plato}</span>
                <span className={styles.panelBarra}>
                  <span
                    data-barra=""
                    style={{ width: `${(l.sueltos / MAXIMO) * 100}%` }}
                    className={styles.barraSuelto}
                  />
                  <span
                    data-barra=""
                    style={{ width: `${(l.pases / MAXIMO) * 100}%` }}
                    className={styles.barraPase}
                  />
                </span>
                <span className="num">{l.sueltos + l.pases}</span>
              </div>
            ))}
            <div className={styles.leyenda}>
              <span>
                <i className={styles.barraSuelto} /> Pedidos del día
              </span>
              <span>
                <i className={styles.barraPase} /> Pases
              </span>
            </div>
            <div className={styles.bandejaMock}>
              <div data-fila="" className={styles.filaMock}>
                <span>
                  Ana Q. · Silpancho × 1<small>12:30 · Recoger</small>
                </span>
                <span data-check="" className={styles.check}>
                  ✓
                </span>
              </div>
              <div data-fila="" className={styles.filaMock}>
                <span>
                  Diego M. · Ají de fideo × 2<small>12:45 · Entrega</small>
                </span>
                <span className="pastilla" data-estado="pendiente">
                  Nuevo
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.sistema}>
          <h3 className={styles.sistemaTitulo}>
            Y además, un sistema para todo el negocio. <span>Gratis.</span>
          </h3>
          <p className={styles.sistemaBajada}>
            No es una promesa: ya funciona en la demo. Toca cualquier módulo y úsalo.
          </p>

          <ul data-modulos="" className={styles.modulos}>
            {MODULOS.map((m) => (
              <li key={m.href} data-modulo="">
                <Link href={m.href}>
                  <strong>{m.titulo}</strong>
                  <small>{m.texto}</small>
                  <span aria-hidden="true">Probar →</span>
                </Link>
              </li>
            ))}
          </ul>

          <div data-valores="" className={styles.valores}>
            <div data-valor="" className={styles.precios}>
              <h4>Lo que cuesta un sistema aparte</h4>
              <ul>
                {SOFTWARE_RESTAURANTES.map((p) => (
                  <li key={p.nombre}>
                    <span>
                      {p.nombre}
                      <small>{p.plan}</small>
                    </span>
                    <strong className="num">Bs {p.precioBs}</strong>
                    <a href={p.url} target="_blank" rel="noreferrer" aria-label={`Precios de ${p.nombre}`}>
                      ↗
                    </a>
                  </li>
                ))}
                <li className={styles.precioNuestro}>
                  <span>
                    mediodía
                    <small>incluido al usar la app</small>
                  </span>
                  <strong className="num">Bs 0</strong>
                </li>
              </ul>
              <p className={styles.notaCalculo}>
                Precios mensuales publicados, leídos en diciembre de 2026. Esos sistemas traen funciones que
                mediodía todavía no tiene, como facturación SIAT o gestión de mesas.
              </p>
            </div>

            <div data-valor="">
              <Calculadora />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
