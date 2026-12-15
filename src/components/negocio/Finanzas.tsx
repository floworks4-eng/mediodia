"use client";

import { useRef } from "react";
import { Contador } from "@/components/ui/Contador";
import { Icono } from "@/components/ui/Icono";
import { cierreCsv, metricas, TASA_COMISION } from "@/domain/metricas";
import { buscarRestaurante } from "@/domain/operaciones";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Barras, Dona } from "./Graficos";
import styles from "./negocio.module.css";

const bsEntero = (n: number) => bs(Math.round(n));

export function Finanzas() {
  const { estado, avisar } = useDemo();
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const m = metricas(estado, r.id)!;
  const raiz = useRef<HTMLDivElement>(null);
  const entregadas = estado.comisiones.filter((c) =>
    c.paseId
      ? estado.pases.some((p) => p.id === c.paseId && p.restauranteId === r.id)
      : estado.pedidos.some((p) => p.id === c.pedidoId && p.restauranteId === r.id),
  );
  const registrada = entregadas.reduce((s, c) => s + c.montoBs, 0);
  const semana = m.semana.reduce((s, d) => s + d.ventasBs, 0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-tarjeta]", { y: 30, opacity: 0, stagger: 0.06, duration: 0.8, ease: EASE.entrada });
      });
    },
    { scope: raiz, dependencies: [r.id] },
  );

  const descargar = () => {
    const blob = new Blob([`﻿${cierreCsv(estado, r.id)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cierre-${r.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    avisar("Cierre del día descargado");
  };

  return (
    <div ref={raiz} className={styles.finanzas}>
      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.cierre}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Cierre de hoy</h2>
          <button className="btn btn-primario btn-chico" onClick={descargar}>
            <Icono nombre="descarga" tamano={16} /> Descargar CSV
          </button>
        </div>
        <dl className={styles.cuentas}>
          <dt>Ventas brutas ({m.pedidos} pedidos)</dt>
          <dd>
            <Contador valor={m.ventasBs} formato={bsEntero} />
          </dd>
          <dt>Comisión mediodía ({Math.round(TASA_COMISION * 100)} %)</dt>
          <dd className={styles.resta}>− {bs(m.comisionBs)}</dd>
          <dt className={styles.cuentaTotal}>Neto a recibir</dt>
          <dd className={styles.cuentaTotal}>
            <Contador valor={m.netoBs} formato={bsEntero} />
          </dd>
        </dl>
        <p className={styles.nota}>
          Comisión ya registrada por entregas: <strong className="num">{bs(registrada)}</strong>. Pagos
          simulados. Con pases la comisión baja al 8 % (semanal) y 6 % (mensual), porque la demanda está
          asegurada.
        </p>
      </section>

      <section data-tarjeta="" className={styles.tarjeta}>
        <div className={styles.tarjetaCabecera}>
          <h2>Cómo te pagaron</h2>
        </div>
        <Dona
          partes={[
            { etiqueta: `QR · ${bs(m.qrBs)}`, valor: m.qrBs, color: "#111111" },
            { etiqueta: `Efectivo · ${bs(m.efectivoBs)}`, valor: m.efectivoBs, color: "#ffb400" },
          ]}
        />
      </section>

      <section data-tarjeta="" className={styles.tarjeta}>
        <div className={styles.tarjetaCabecera}>
          <h2>Ingresos asegurados</h2>
        </div>
        <p className={styles.numeroGrande}>
          <Contador valor={m.ingresoPasesBs} formato={bsEntero} />
        </p>
        <p className={styles.nota}>
          De {m.pasesActivos} pases activos. Es dinero que ya sabes que entra esta semana, aunque llueva o
          haya bloqueos.
        </p>
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.semanaFinanzas}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Ventas de los últimos días</h2>
          <span className={styles.nota}>Total {bs(semana)}</span>
        </div>
        <Barras
          datos={m.semana.map((d) => ({ etiqueta: d.dia, valor: d.ventasBs }))}
          formato={bsEntero}
          alto={220}
        />
      </section>
    </div>
  );
}
