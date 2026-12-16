"use client";

import { useRef, useState } from "react";
import { Contador } from "@/components/ui/Contador";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { metricas } from "@/domain/metricas";
import { buscarRestaurante, descuentoDe } from "@/domain/operaciones";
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

  const agregar = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await demo.agregarPlato({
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
      <div className={styles.tarjeta}>
        <button
          type="button"
          className="btn btn-borde btn-chico"
          disabled={!r.menuAnterior?.platos.length}
          aria-describedby="ayuda-ayer"
          onClick={() => {
            if (
              window.confirm(
                `¿Aplicar los precios y las porciones de ayer en ${r.nombre}? Se reemplazarán los ajustes de hoy en los platos que coincidan.`,
              )
            ) {
              void demo.reutilizarMenu();
            }
          }}
        >
          Reutilizar menú de ayer
        </button>
        <p id="ayuda-ayer" className={styles.nota}>
          {r.menuAnterior?.platos.length
            ? "Recupera precios y porciones planificadas de ayer. Descuenta lo vendido hoy. Ajusta las cantidades con − y +."
            : "Sin carta de ayer. Se guarda al avanzar un día en el reloj de la demo."}
        </p>
      </div>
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
                  key={p.precioBs}
                  defaultValue={p.precioBs}
                  onBlur={(e) => {
                    const precioBs = Number(e.target.value);
                    if (precioBs !== p.precioBs) demo.actualizarPlato(p.id, { precioBs });
                  }}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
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

      <AjustesPases key={r.id} />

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

/** Cupo, hora límite, plato por defecto y descuentos de los pases (RN0, RN10, RN14). */
function AjustesPases() {
  const { estado, configurar } = useDemo();
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const inicial = {
    cupo: String(r.cupoPasesDia),
    hlp: r.hlp,
    plato: r.platoDefectoId,
    semanal: String(Math.round(descuentoDe(r, "semanal") * 100)),
    mensual: String(Math.round(descuentoDe(r, "mensual") * 100)),
  };
  const [f, setF] = useState(inicial);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    configurar({
      cupoPasesDia: Number(f.cupo),
      hlp: f.hlp,
      platoDefectoId: f.plato,
      descuentos: { semanal: Number(f.semanal) / 100, mensual: Number(f.mensual) / 100 },
    });
  };
  const campo = (clave: keyof typeof inicial) => ({
    value: f[clave],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setF({ ...f, [clave]: e.target.value }),
  });

  return (
    <form className={`${styles.tarjeta} ${styles.formNuevo}`} onSubmit={guardar}>
      <h2>Pases y precios</h2>
      <label>
        Cupo de pases por día
        <input type="number" min={0} {...campo("cupo")} />
      </label>
      <label>
        Hora límite para elegir
        <input type="time" {...campo("hlp")} />
      </label>
      <label>
        Plato por defecto
        <select {...campo("plato")}>
          {r.platos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
        </select>
      </label>
      <label>
        Descuento semanal (%)
        <input type="number" min={0} max={25} {...campo("semanal")} />
      </label>
      <label>
        Descuento mensual (%)
        <input type="number" min={0} max={25} {...campo("mensual")} />
      </label>
      <button className="btn btn-primario" type="submit">
        Guardar
      </button>
      <p className={styles.nota}>Los pases ya contratados conservan su precio.</p>
    </form>
  );
}
