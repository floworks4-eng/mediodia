"use client";

import Link from "next/link";
import { useRef } from "react";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import styles from "./landing.module.css";

const LINEAS = [
  { plato: "Silpancho", sueltos: 14, pases: 9 },
  { plato: "Ají de fideo", sueltos: 8, pases: 6 },
  { plato: "Pollo al horno", sueltos: 7, pases: 4 },
];
const MAXIMO = 25;
const TOTAL = LINEAS.reduce((s, l) => s + l.sueltos + l.pases, 0);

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
            <p className={`${styles.etiqueta} ${styles.etiquetaOscura}`}>06 · Para restaurantes</p>
            <h2 id="rest-titulo" className={styles.tituloSeccion}>
              Sabe a las 10:30 cuánto cocinar.{" "}
              <span className={styles.gris}>No a las 13:30 cuánto botar.</span>
            </h2>
            <ul data-beneficios="" className={styles.beneficios}>
              <li data-beneficio="">
                <strong>Demanda anticipada.</strong> Los pases te dicen cuántas porciones tienes vendidas toda
                la semana.
              </li>
              <li data-beneficio="">
                <strong>Cero sobreventa.</strong> Cada porción se descuenta una sola vez, aunque dos personas
                pidan a la vez.
              </li>
              <li data-beneficio="">
                <strong>Un solo panel.</strong> Pedidos, producción del día y menú, desde el celular de la
                cocina.
              </li>
            </ul>
            <Link href="/negocio" className="btn btn-sol">
              Probar el sistema para restaurantes
            </Link>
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
      </div>
    </section>
  );
}
