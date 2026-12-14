"use client";

import Link from "next/link";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { disponible } from "@/domain/operaciones";
import type { Restaurante } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import styles from "./cliente.module.css";

export function TarjetaRestaurante({
  r,
  ancha = false,
  tienePase = false,
}: {
  r: Restaurante;
  ancha?: boolean;
  tienePase?: boolean;
}) {
  const destacado = r.platos.find((p) => p.popular) ?? r.platos[0];
  // "Desde" toma solo platos de fondo: una sopa o una bebida sueltas no son un almuerzo.
  const desde = Math.min(
    ...r.platos
      .filter((p) => p.seccion === "Almuerzos completos" || p.seccion === "Segundos")
      .map((p) => p.precioBs),
  );
  const pocas = r.platos.some((p) => disponible(p) && p.porcionesDisp <= 5 && p.seccion !== "Bebidas");
  return (
    <Link
      href={`/app/restaurante/${r.id}`}
      data-tarjeta=""
      data-flip-id={r.id}
      className={`${styles.tarjeta} ${ancha ? styles.tarjetaAncha : ""} ${r.abierto ? "" : styles.cerrado}`}
    >
      <div
        className={styles.portada}
        style={{ background: `linear-gradient(135deg, ${r.colores[0]}, ${r.colores[1]})` }}
      >
        <span className={styles.burbuja} aria-hidden="true" />
        <IlustracionPlato
          colores={destacado.colores}
          semilla={destacado.id}
          tamano="78%"
          className={styles.platoPortada}
        />
        <span className={`${styles.etiquetaVidrio} vidrio`}>
          <Icono nombre="reloj" tamano={14} />
          {r.tiempoMin[0]}–{r.tiempoMin[1]} min
        </span>
        {tienePase && <span className={styles.etiquetaPase}>Tu pase</span>}
        {!r.abierto && <span className={styles.etiquetaCerrado}>Cerrado ahora</span>}
        {r.abierto && pocas && !tienePase && (
          <span className={styles.etiquetaPocas}>Quedan pocas porciones</span>
        )}
      </div>
      <div className={styles.tarjetaInfo}>
        <div className={styles.tarjetaFila}>
          <h3>{r.nombre}</h3>
          <span className={styles.rating}>
            <Icono nombre="estrella" tamano={14} />
            {r.rating.toFixed(1)}
          </span>
        </div>
        <p className={styles.meta}>
          {r.etiquetas.join(" · ")} · {r.zona} · {r.distanciaKm.toFixed(1)} km
        </p>
        <p className={styles.meta}>
          Desde <strong className="num">{bs(desde)}</strong>
          {r.aceptaEntrega ? ` · Entrega ${bs(r.costoEntregaBs)}` : " · Solo recoger"}
        </p>
      </div>
    </Link>
  );
}
