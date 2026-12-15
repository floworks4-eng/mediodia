"use client";

import { useRef } from "react";
import { clientes } from "@/domain/metricas";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import { DIAS } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./negocio.module.css";

export function Clientes() {
  const { estado, entregarPase } = useDemo();
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const filas = clientes(estado, r.id);
  const pases = estado.pases.filter((p) => p.restauranteId === r.id);
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-fila]", { x: -20, opacity: 0, stagger: 0.04, duration: 0.6, ease: EASE.entrada });
      });
    },
    { scope: raiz, dependencies: [r.id] },
  );

  return (
    <div ref={raiz} className={styles.clientes}>
      <section className={styles.tarjeta}>
        <div className={styles.tarjetaCabecera}>
          <h2>Pases activos</h2>
          <span className={styles.nota}>
            {pases.length} de {r.cupoPasesDia} cupos por día · elección hasta las {r.hlp}
          </span>
        </div>
        {pases.length === 0 ? (
          <p className={styles.nota}>
            Todavía no hay pases. Cuando un oficinista contrata uno, aparece aquí con su plato de cada día y
            suma a “Cocinar hoy”.
          </p>
        ) : (
          <div className={styles.listaPases}>
            {pases.map((p) => (
              <article key={p.id} data-fila="" className={styles.filaPase}>
                <div>
                  <strong>{p.clienteNombre}</strong>
                  <small>
                    {p.tipo === "semanal" ? "Semanal" : "Mensual"} · {bs(p.precioPactadoBs)} fijado
                  </small>
                </div>
                <div className={styles.diasPase}>
                  {p.creditos.map((c) => (
                    <span
                      key={c.dia}
                      className={
                        c.estado === "saltado" ? styles.diaSaltado : c.platoId ? styles.diaElegido : undefined
                      }
                      title={`${DIAS[c.dia]}: ${c.estado === "saltado" ? "saltado" : (buscarPlato(r, c.platoId ?? r.platoDefectoId)?.nombre ?? "")}`}
                    >
                      {DIAS[c.dia].charAt(0)}
                    </span>
                  ))}
                </div>
                {(() => {
                  const hoy = p.creditos.find((c) => c.dia === estado.reloj.dia);
                  if (p.estado === "suspendido" || !hoy || hoy.estado === "saltado") return null;
                  return hoy.estado === "consumido" ? (
                    <small className={styles.nota}>Entregado hoy</small>
                  ) : (
                    <button className="btn btn-primario btn-chico" onClick={() => entregarPase(p.id)}>
                      Entregar hoy
                    </button>
                  );
                })()}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.tarjeta}>
        <div className={styles.tarjetaCabecera}>
          <h2>Clientes de hoy</h2>
          <span className={styles.nota}>Ordenados por gasto</span>
        </div>
        <div className={styles.tablaClientes} role="table">
          <div className={styles.filaClienteCabecera} role="row">
            <span role="columnheader">Cliente</span>
            <span role="columnheader">Pedidos</span>
            <span role="columnheader">Gasto</span>
            <span role="columnheader">Último</span>
            <span role="columnheader">Pase</span>
          </div>
          {filas.map((f) => (
            <div key={f.nombre} data-fila="" className={styles.filaCliente} role="row">
              <span role="cell" className={styles.celdaCliente}>
                <i>{f.nombre.charAt(0)}</i>
                {f.nombre}
              </span>
              <span role="cell" className="num">
                {f.pedidos}
              </span>
              <span role="cell" className="num">
                {bs(f.gastoBs)}
              </span>
              <span role="cell" className="num">
                {f.ultimo}
              </span>
              <span role="cell">{f.pase ? <span className={styles.etiquetaPase}>{f.pase}</span> : "—"}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
