"use client";

import { useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import type { EstadoPedido, Modalidad, Pedido } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, Flip, gsap, MOVIMIENTO_COMPLETO, reducirMovimiento, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./negocio.module.css";

const COLUMNAS: { estado: EstadoPedido; titulo: string; vacio: string }[] = [
  { estado: "pendiente", titulo: "Nuevos", vacio: "Sin pedidos nuevos" },
  { estado: "confirmado", titulo: "En cocina", vacio: "Nada en preparación" },
  { estado: "listo", titulo: "Listos", vacio: "Nada esperando" },
  { estado: "entregado", titulo: "Entregados", vacio: "Aún no entregas pedidos" },
];

function minutos(hora: string) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

export function TableroPedidos() {
  const demo = useDemo();
  const { estado } = demo;
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const [filtro, setFiltro] = useState<Modalidad | "todos">("todos");
  const raiz = useRef<HTMLDivElement>(null);
  const estadoFlip = useRef<Flip.FlipState | null>(null);
  const vistos = useRef(new Set<string>());

  const pedidos = estado.pedidos.filter(
    (p) => p.restauranteId === r.id && (filtro === "todos" || p.modalidad === filtro),
  );
  const rechazados = pedidos.filter((p) => ["rechazado", "cancelado", "vencido"].includes(p.estado));
  const firma = pedidos.map((p) => `${p.id}:${p.estado}`).join();

  // Antes de cambiar un pedido se guarda dónde estaba cada tarjeta, para animar el movimiento.
  const accion = (fn: () => void) => {
    estadoFlip.current = Flip.getState("[data-pedido]");
    fn();
  };

  useGSAP(
    () => {
      if (reducirMovimiento()) {
        estadoFlip.current = null;
        return;
      }
      if (estadoFlip.current) {
        Flip.from(estadoFlip.current, {
          targets: "[data-pedido]",
          duration: 0.65,
          ease: "power3.inOut",
          absolute: true,
          zIndex: 5,
          onEnter: (els) =>
            gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }),
        });
        estadoFlip.current = null;
      }
      // Los pedidos que llegan entran con un destello amarillo.
      raiz.current?.querySelectorAll<HTMLElement>("[data-pedido]").forEach((el) => {
        const id = el.dataset.pedido!;
        if (vistos.current.has(id)) return;
        const primeraVez = vistos.current.size === 0;
        vistos.current.add(id);
        if (!primeraVez && el.closest("[data-columna='pendiente']")) {
          gsap.fromTo(
            el,
            { y: -30, opacity: 0, boxShadow: "0 0 0 4px rgba(255,180,0,0.9)" },
            { y: 0, opacity: 1, boxShadow: "0 0 0 0px rgba(255,180,0,0)", duration: 1.4, ease: EASE.entrada },
          );
        }
      });
    },
    { scope: raiz, dependencies: [firma] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-columna]", { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: EASE.entrada });
      });
    },
    { scope: raiz, dependencies: [r.id] },
  );

  const tarjeta = (p: Pedido) => {
    const espera = Math.max(0, minutos(estado.reloj.hora) - minutos(p.creadoEn));
    return (
      <article
        key={p.id}
        data-pedido={p.id}
        data-flip-id={p.id}
        className={`${styles.pedido} ${styles[`pedido_${p.estado}`] ?? ""}`}
      >
        <header className={styles.pedidoCabecera}>
          <strong className={styles.pedidoCodigo}>{p.codigo}</strong>
          <span className={styles.pedidoHora}>
            <Icono nombre={p.modalidad === "recoger" ? "bolsa" : "moto"} tamano={15} />
            {p.hora}
          </span>
        </header>
        <p className={styles.pedidoCliente}>{p.clienteNombre}</p>
        <ul className={styles.pedidoItems}>
          {p.items.map((i) => (
            <li key={i.platoId}>
              <strong className="num">{i.cantidad}×</strong> {buscarPlato(r, i.platoId)?.nombre}
            </li>
          ))}
        </ul>
        <footer className={styles.pedidoPie}>
          <span className="num">
            {bs(p.totalBs)} · {p.pago === "qr" ? "QR" : "Efectivo"}
          </span>
          {p.estado !== "entregado" && (
            <span
              className={`${styles.espera} ${espera >= 10 && p.estado === "pendiente" ? styles.esperaLarga : ""}`}
            >
              <Icono nombre="reloj" tamano={13} /> {espera} min
            </span>
          )}
        </footer>
        {p.estado === "pendiente" && (
          <div className={styles.pedidoAcciones}>
            <button className="btn btn-borde btn-chico" onClick={() => accion(() => demo.rechazar(p.id))}>
              Rechazar
            </button>
            <button className="btn btn-sol btn-chico" onClick={() => accion(() => demo.aceptar(p.id))}>
              Aceptar
            </button>
          </div>
        )}
        {p.estado === "confirmado" && (
          <button
            className={`btn btn-primario btn-chico ${styles.pedidoBoton}`}
            onClick={() => accion(() => demo.avanzar(p.id))}
          >
            Marcar listo
          </button>
        )}
        {p.estado === "listo" && (
          <button
            className={`btn btn-borde btn-chico ${styles.pedidoBoton}`}
            onClick={() => accion(() => demo.avanzar(p.id))}
          >
            <Icono nombre="check" tamano={16} /> Entregado
          </button>
        )}
      </article>
    );
  };

  return (
    <div ref={raiz} className={styles.tablero}>
      <div className={styles.filtrosTablero}>
        {(
          [
            ["todos", "Todos"],
            ["recoger", "Recoger"],
            ["entrega", "Entrega"],
          ] as const
        ).map(([id, texto]) => (
          <button
            key={id}
            className={filtro === id ? styles.filtroActivo : undefined}
            onClick={() => setFiltro(id)}
          >
            {texto}
          </button>
        ))}
        <span className={styles.nota}>
          Aceptar descuenta las porciones de todos los platos del pedido, o de ninguno.
        </span>
      </div>
      <div className={styles.columnas}>
        {COLUMNAS.map((c) => {
          const lista = pedidos.filter((p) => p.estado === c.estado);
          const mostrados = c.estado === "entregado" ? lista.slice(0, 6) : lista;
          return (
            <section key={c.estado} data-columna={c.estado} className={styles.columna}>
              <header className={styles.columnaCabecera}>
                <h2>{c.titulo}</h2>
                <span className={styles.contadorColumna}>{lista.length}</span>
              </header>
              <div className={styles.columnaCuerpo}>
                {mostrados.map(tarjeta)}
                {lista.length === 0 && <p className={styles.columnaVacia}>{c.vacio}</p>}
                {lista.length > mostrados.length && (
                  <p className={styles.nota}>y {lista.length - mostrados.length} más hoy</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {rechazados.length > 0 && (
        <p className={styles.nota}>
          Rechazados, cancelados o vencidos hoy:{" "}
          {rechazados.map((p) => `${p.codigo} (${p.motivo})`).join(", ")}
        </p>
      )}
    </div>
  );
}
