"use client";

import { useRef, useState } from "react";
import { Contador } from "@/components/ui/Contador";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { metricas } from "@/domain/metricas";
import { buscarRestaurante } from "@/domain/operaciones";
import type { Seccion } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./negocio.module.css";

const SECCIONES: Seccion[] = ["Almuerzos completos", "Segundos", "Sopas", "Bebidas"];

export function Carta() {
  const demo = useDemo();
  const { estado } = demo;
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const vendidos = new Map(metricas(estado, r.id)!.topPlatos.map((t) => [t.plato.id, t.cantidad]));
  const [nuevo, setNuevo] = useState({
    nombre: "",
    precio: "30",
    porciones: "20",
    seccion: "Almuerzos completos" as Seccion,
  });
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-fila]", { y: 20, opacity: 0, stagger: 0.04, duration: 0.6, ease: EASE.entrada });
      });
    },
    { scope: raiz, dependencies: [r.id, r.platos.length] },
  );

  const agregar = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = demo.agregarPlato({
      nombre: nuevo.nombre,
      precioBs: Number(nuevo.precio),
      porciones: Number(nuevo.porciones),
      seccion: nuevo.seccion,
    });
    if (ok) setNuevo((n) => ({ ...n, nombre: "" }));
  };

  return (
    <div ref={raiz} className={styles.carta}>
      <p className={styles.nota}>
        Ajusta las porciones que preparas hoy. Lo vendido no se puede quitar: el sistema nunca deja vender más
        de lo que hay.
      </p>
      <div className={styles.tablaCarta} role="table" aria-label="Carta y stock">
        <div className={styles.filaCartaCabecera} role="row">
          <span role="columnheader">Plato</span>
          <span role="columnheader">Precio</span>
          <span role="columnheader">Vendidas hoy</span>
          <span role="columnheader">Disponibles</span>
          <span role="columnheader">Estado</span>
        </div>
        {r.platos.map((p) => {
          const ocupacion = p.porcionesTotal ? (p.porcionesTotal - p.porcionesDisp) / p.porcionesTotal : 0;
          return (
            <div
              key={p.id}
              data-fila=""
              className={`${styles.filaCarta} ${p.agotado ? styles.filaAgotada : ""}`}
              role="row"
            >
              <span className={styles.celdaPlato} role="cell">
                <IlustracionPlato colores={p.colores} semilla={p.id} tamano={44} />
                <span>
                  <strong>{p.nombre}</strong>
                  <small>
                    {p.seccion}
                    {p.id === r.platoDefectoId ? " · por defecto del pase" : ""}
                  </small>
                </span>
              </span>
              <span role="cell" className={styles.celdaPrecio}>
                <span>Bs</span>
                <input
                  type="number"
                  min={1}
                  value={p.precioBs}
                  onChange={(e) => demo.actualizarPlato(p.id, { precioBs: Number(e.target.value) })}
                  aria-label={`Precio de ${p.nombre}`}
                />
              </span>
              <span role="cell" className={styles.celdaVendidas}>
                <strong className="num">{vendidos.get(p.id) ?? 0}</strong>
                <span className={styles.ocupacion}>
                  <span style={{ width: `${ocupacion * 100}%` }} />
                </span>
              </span>
              <span role="cell" className={styles.stepper}>
                <button
                  onClick={() => demo.actualizarPlato(p.id, { porcionesTotal: p.porcionesTotal - 1 })}
                  aria-label={`Menos porciones de ${p.nombre}`}
                >
                  <Icono nombre="menos" tamano={16} />
                </button>
                <Contador valor={p.porcionesDisp} />
                <button
                  onClick={() => demo.actualizarPlato(p.id, { porcionesTotal: p.porcionesTotal + 1 })}
                  aria-label={`Más porciones de ${p.nombre}`}
                >
                  <Icono nombre="mas" tamano={16} />
                </button>
              </span>
              <span role="cell">
                <label className={styles.interruptor}>
                  <input
                    type="checkbox"
                    checked={!p.agotado}
                    onChange={(e) => demo.actualizarPlato(p.id, { agotado: !e.target.checked })}
                  />
                  <span aria-hidden="true" />
                  {p.agotado ? "Agotado" : "A la venta"}
                </label>
              </span>
            </div>
          );
        })}
      </div>

      <form className={`${styles.tarjeta} ${styles.formNuevo}`} onSubmit={agregar}>
        <h2>Agregar un plato</h2>
        <label>
          Nombre
          <input
            value={nuevo.nombre}
            onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
            placeholder="Charquekan"
            required
            minLength={3}
          />
        </label>
        <label>
          Precio (Bs)
          <input
            type="number"
            min={1}
            value={nuevo.precio}
            onChange={(e) => setNuevo({ ...nuevo, precio: e.target.value })}
          />
        </label>
        <label>
          Porciones hoy
          <input
            type="number"
            min={1}
            value={nuevo.porciones}
            onChange={(e) => setNuevo({ ...nuevo, porciones: e.target.value })}
          />
        </label>
        <label>
          Sección
          <select
            value={nuevo.seccion}
            onChange={(e) => setNuevo({ ...nuevo, seccion: e.target.value as Seccion })}
          >
            {SECCIONES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button className="btn btn-primario" type="submit">
          <Icono nombre="mas" tamano={18} /> Agregar a la carta
        </button>
        <p className={styles.nota}>
          Aparece al instante en la app de clientes. Precio de referencia: {bs(30)} el almuerzo completo.
        </p>
      </form>
    </div>
  );
}
