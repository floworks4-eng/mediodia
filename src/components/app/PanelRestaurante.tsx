"use client";

import { useRef, useState } from "react";
import { buscarPlato, buscarRestaurante, ingresosDelDia, produccion } from "@/domain/operaciones";
import { DIAS, type Pedido } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP, entrar } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Contador } from "@/components/ui/Contador";
import styles from "./app.module.css";

type Vista = "bandeja" | "produccion" | "menu";

export function PanelRestaurante() {
  const demo = useDemo();
  const { estado, usuario } = demo;
  const [vista, setVista] = useState<Vista>("bandeja");
  const raiz = useRef<HTMLDivElement>(null);
  const r = usuario.restauranteId ? buscarRestaurante(estado, usuario.restauranteId) : undefined;
  const pedidos = r ? estado.pedidos.filter((p) => p.restauranteId === r.id) : [];
  const pendientes = pedidos.filter((p) => p.estado === "pendiente");
  const enCurso = pedidos.filter((p) => p.estado === "confirmado" || p.estado === "listo");
  const lineas = r ? produccion(estado, r.id, estado.reloj.dia) : [];
  const totalCocinar = lineas.reduce((s, l) => s + l.total, 0);
  const maximo = Math.max(10, ...lineas.map((l) => l.total));
  const ingresos = r ? ingresosDelDia(estado, r.id) : { ventas: 0, comision: 0, pedidos: 0 };
  const pasesActivos = r ? estado.pases.filter((p) => p.restauranteId === r.id).length : 0;
  const firma = `${pendientes.map((p) => p.id).join()}|${lineas.map((l) => l.total).join()}`;
  const vistos = useRef(new Set<string>());

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-kpi]", { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: EASE.entrada });
      });
    },
    { scope: raiz, dependencies: [r?.id] },
  );

  // Cada pedido nuevo entra con un destello amarillo; las barras crecen a su nuevo valor.
  useGSAP(
    () => {
      raiz.current?.querySelectorAll<HTMLElement>("[data-pedido]").forEach((el) => {
        const id = el.dataset.pedido!;
        if (vistos.current.has(id)) return;
        vistos.current.add(id);
        entrar(el, { x: -30, opacity: 0, duration: 0.6, ease: EASE.entrada });
        gsap.fromTo(
          el,
          { backgroundColor: "#fff1cc" },
          { backgroundColor: "#ffffff", duration: 1.6, delay: 0.3, clearProps: "backgroundColor" },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-ancho]").forEach((b) => {
        gsap.to(b, { width: `${b.dataset.ancho}%`, duration: 0.9, ease: EASE.suave });
      });
    },
    { scope: raiz, dependencies: [firma, vista] },
  );

  if (!r) {
    const restaurantes = estado.usuarios.filter((u) => u.rol === "restaurante");
    return (
      <div className={styles.pagina}>
        <header className={styles.paginaCabecera}>
          <p className={styles.sobretitulo}>Panel del restaurante</p>
          <h1>¿Qué restaurante eres?</h1>
          <p className={styles.bajada}>
            En la demo puedes entrar como cualquiera de los cuatro restaurantes.
          </p>
        </header>
        <div className={styles.grillaRest}>
          {restaurantes.map((u) => (
            <button key={u.id} className={styles.tarjetaRest} onClick={() => demo.cambiarUsuario(u.id)}>
              <span className={styles.zona}>Entrar como {u.nombre}</span>
              <h2>{u.detalle}</h2>
              <span className={styles.flecha}>→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const nombreCliente = (p: Pedido) => estado.usuarios.find((u) => u.id === p.usuarioId)?.nombre ?? "Cliente";

  return (
    <div ref={raiz} className={styles.pagina}>
      <header className={styles.paginaCabecera}>
        <p className={styles.sobretitulo}>
          Panel · {DIAS[estado.reloj.dia]} {estado.reloj.hora}
        </p>
        <h1>{r.nombre}</h1>
      </header>

      <div className={styles.kpis}>
        <div data-kpi="" className={`${styles.kpi} ${styles.kpiOscuro}`}>
          <span>Cocinar hoy</span>
          <Contador valor={totalCocinar} className={styles.kpiNumero} />
          <small>porciones</small>
        </div>
        <div data-kpi="" className={styles.kpi}>
          <span>Pedidos nuevos</span>
          <Contador valor={pendientes.length} className={styles.kpiNumero} />
        </div>
        <div data-kpi="" className={styles.kpi}>
          <span>Pases activos</span>
          <Contador valor={pasesActivos} className={styles.kpiNumero} />
        </div>
        <div data-kpi="" className={styles.kpi}>
          <span>Ventas entregadas</span>
          <Contador valor={ingresos.ventas} formato={(n) => bs(Math.round(n))} className={styles.kpiNumero} />
          <small>Comisión 10 %: {bs(ingresos.comision)}</small>
        </div>
      </div>

      <div className={styles.vistas} role="tablist">
        {(
          [
            ["bandeja", `Bandeja${pendientes.length ? ` (${pendientes.length})` : ""}`],
            ["produccion", "Producción"],
            ["menu", "Menú del día"],
          ] as [Vista, string][]
        ).map(([id, texto]) => (
          <button
            key={id}
            role="tab"
            aria-selected={vista === id}
            className={vista === id ? styles.vistaActiva : undefined}
            onClick={() => setVista(id)}
          >
            {texto}
          </button>
        ))}
      </div>

      {vista === "bandeja" && (
        <div className={styles.bandeja}>
          <section>
            <h2 className={styles.subtitulo}>Nuevos</h2>
            {pendientes.length === 0 && (
              <p className={styles.vacio}>
                Sin pedidos nuevos. Abre la app como oficinista en otra pestaña y haz un pedido.
              </p>
            )}
            {pendientes.map((p) => {
              const plato = buscarPlato(r, p.platoId)!;
              return (
                <article key={p.id} data-pedido={p.id} className={styles.filaPedido}>
                  <div>
                    <strong>
                      {p.cantidad} × {plato.nombre}
                    </strong>
                    <small>
                      {nombreCliente(p)} · {p.modalidad === "recoger" ? "Recoger" : "Entrega"} ·{" "}
                      <span className="num">{bs(p.totalBs)}</span> · quedan {plato.porcionesDisp}
                    </small>
                  </div>
                  <div className={styles.acciones}>
                    <button className="btn btn-borde btn-chico" onClick={() => demo.rechazar(p.id)}>
                      Rechazar
                    </button>
                    <button className="btn btn-sol btn-chico" onClick={() => demo.aceptar(p.id)}>
                      Aceptar
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
          <section>
            <h2 className={styles.subtitulo}>En preparación</h2>
            {enCurso.length === 0 && <p className={styles.vacio}>Nada en preparación.</p>}
            {enCurso.map((p) => {
              const plato = buscarPlato(r, p.platoId)!;
              return (
                <article key={p.id} data-pedido={p.id} className={styles.filaPedido}>
                  <div>
                    <strong>
                      {p.cantidad} × {plato.nombre}
                    </strong>
                    <small>
                      {nombreCliente(p)} ·{" "}
                      <span className="pastilla" data-estado={p.estado}>
                        {p.estado === "listo" ? "Listo" : "Confirmado"}
                      </span>
                    </small>
                  </div>
                  <button className="btn btn-primario btn-chico" onClick={() => demo.avanzar(p.id)}>
                    {p.estado === "confirmado" ? "Marcar listo" : "Entregado"}
                  </button>
                </article>
              );
            })}
          </section>
        </div>
      )}

      {vista === "produccion" && (
        <section className={styles.bloque}>
          <p className={styles.bajada}>
            Pedidos confirmados más los créditos de pases del día. El plato por defecto cuenta para quien no
            eligió.
          </p>
          <div className={styles.produccion}>
            {lineas.map((l) => (
              <div key={l.plato.id} className={styles.lineaProd}>
                <span className={styles.lineaNombre}>{l.plato.nombre}</span>
                <span className={styles.lineaBarra}>
                  <span
                    data-ancho={(l.sueltos / maximo) * 100}
                    className={styles.barraSueltos}
                    style={{ width: 0 }}
                  />
                  <span
                    data-ancho={(l.pases / maximo) * 100}
                    className={styles.barraPases}
                    style={{ width: 0 }}
                  />
                </span>
                <span className={styles.lineaTotal}>
                  <Contador valor={l.total} />
                  <small>
                    {l.sueltos} pedidos · {l.pases} pases
                  </small>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {vista === "menu" && (
        <section className={styles.bloque}>
          {r.platos.map((p) => (
            <div key={p.id} className={styles.filaMenu}>
              <div>
                <strong>{p.nombre}</strong>
                <small>
                  {bs(p.precioBs)} · vendidas {p.porcionesTotal - p.porcionesDisp} de {p.porcionesTotal}
                  {p.id === r.platoDefectoId ? " · plato por defecto" : ""}
                </small>
              </div>
              <div className={styles.stepper}>
                <button
                  onClick={() => demo.cambiarPorciones(r.id, p.id, p.porcionesTotal - 1)}
                  aria-label={`Menos porciones de ${p.nombre}`}
                >
                  −
                </button>
                <Contador valor={p.porcionesDisp} />
                <button
                  onClick={() => demo.cambiarPorciones(r.id, p.id, p.porcionesTotal + 1)}
                  aria-label={`Más porciones de ${p.nombre}`}
                >
                  +
                </button>
              </div>
              <label className={styles.interruptor}>
                <input
                  type="checkbox"
                  checked={p.agotado}
                  onChange={(e) => demo.marcarAgotado(r.id, p.id, e.target.checked)}
                />
                <span aria-hidden="true" />
                Agotado
              </label>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
