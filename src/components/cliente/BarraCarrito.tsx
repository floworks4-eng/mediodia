"use client";

import { useRef } from "react";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import { bs } from "@/lib/formato";
import { gsap, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./cliente.module.css";

/** Barra flotante del carrito: aparece al agregar el primer plato y late con cada uno nuevo. */
export function BarraCarrito({ alAbrir }: { alAbrir: () => void }) {
  const { estado } = useDemo();
  const raiz = useRef<HTMLButtonElement>(null);
  const carrito = estado.carrito;
  const r = carrito ? buscarRestaurante(estado, carrito.restauranteId) : undefined;
  const cantidad = carrito?.lineas.reduce((s, l) => s + l.cantidad, 0) ?? 0;
  const total =
    carrito && r
      ? carrito.lineas.reduce((s, l) => s + (buscarPlato(r, l.platoId)?.precioBs ?? 0) * l.cantidad, 0)
      : 0;
  const visible = cantidad > 0;

  const primera = useRef(true);
  useGSAP(
    () => {
      if (!raiz.current) return;
      const vars = { yPercent: visible ? 0 : 160, autoAlpha: visible ? 1 : 0 };
      // Al montar sin carrito se oculta sin animación (evita que asome vacía).
      if (primera.current) {
        primera.current = false;
        if (!visible) {
          gsap.set(raiz.current, vars);
          return;
        }
      }
      gsap.to(raiz.current, { ...vars, duration: 0.7, ease: visible ? "expo.out" : "power3.in" });
    },
    { dependencies: [visible] },
  );

  useGSAP(
    () => {
      if (cantidad > 0)
        gsap.fromTo(
          "[data-cantidad-carrito]",
          { scale: 1.6 },
          { scale: 1, duration: 0.6, ease: "back.out(3)" },
        );
    },
    { scope: raiz, dependencies: [cantidad] },
  );

  return (
    <button
      ref={raiz}
      id="barra-carrito"
      className={`${styles.barraCarrito} vidrio-oscuro`}
      onClick={alAbrir}
      style={{ visibility: "hidden" }}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <span className={styles.miniaturas} aria-hidden="true">
        {carrito?.lineas.slice(0, 3).map((l) => {
          const p = r && buscarPlato(r, l.platoId);
          return p ? (
            <IlustracionPlato key={l.platoId} colores={p.colores} semilla={p.id} tamano={30} />
          ) : null;
        })}
      </span>
      <span className={styles.barraTexto}>
        <strong>Ver tu pedido</strong>
        <small>{r?.nombre}</small>
      </span>
      <span data-cantidad-carrito="" className={styles.barraCantidad}>
        {cantidad}
      </span>
      <strong className="num">{bs(total)}</strong>
    </button>
  );
}
