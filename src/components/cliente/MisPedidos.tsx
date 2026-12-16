"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { Isotipo } from "@/components/marca/Isotipo";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { avisosDe, gastoDe } from "@/domain/avisos";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import type { EstadoPedido } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./cliente.module.css";

const CLAVE_LEIDOS = "mediodia-avisos-leidos";
const sinSuscripcion = () => () => {};
const guardados = () => localStorage.getItem(CLAVE_LEIDOS) ?? "[]";

const NOMBRE: Record<EstadoPedido, string> = {
  pendiente: "Enviado",
  confirmado: "En la cocina",
  listo: "Listo",
  entregado: "Entregado",
  rechazado: "Rechazado",
  cancelado: "Cancelado",
  vencido: "Vencido",
};

export function MisPedidos() {
  const { estado, usuario } = useDemo();
  const raiz = useRef<HTMLDivElement>(null);
  const mios = estado.pedidos.filter((p) => p.usuarioId === usuario.id);
  const activos = mios.filter((p) => ["pendiente", "confirmado", "listo"].includes(p.estado));
  const anteriores = mios.filter((p) => !activos.includes(p));
  const gasto = gastoDe(estado, usuario.id);
  const previos: string[] = JSON.parse(useSyncExternalStore(sinSuscripcion, guardados, () => "[]"));
  const [marcados, setMarcados] = useState<string[]>([]);
  const nuevos = avisosDe(estado, usuario.id).filter(
    (a) => !previos.includes(a.id) && !marcados.includes(a.id),
  );
  const marcarLeidos = () => {
    const ids = nuevos.map((a) => a.id);
    localStorage.setItem(CLAVE_LEIDOS, JSON.stringify([...previos, ...ids]));
    setMarcados((m) => [...m, ...ids]);
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-entra]", { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: EASE.entrada });
        gsap.to("[data-vacio] [data-rayos]", {
          rotation: 360,
          svgOrigin: "60 60",
          duration: 24,
          ease: "none",
          repeat: -1,
        });
      });
    },
    { scope: raiz, dependencies: [usuario.id] },
  );

  const fila = (p: (typeof mios)[number]) => {
    const r = buscarRestaurante(estado, p.restauranteId)!;
    const primero = buscarPlato(r, p.items[0].platoId);
    return (
      <Link key={p.id} href={`/app/pedidos/${p.id}`} data-entra="" className={`${styles.filaPedido} vidrio`}>
        <span
          className={styles.miniPedido}
          style={{ background: `linear-gradient(135deg, ${r.colores[0]}, ${r.colores[1]})` }}
        >
          {primero && <IlustracionPlato colores={primero.colores} semilla={primero.id} tamano="86%" />}
        </span>
        <span className={styles.filaPedidoTexto}>
          <strong>{r.nombre}</strong>
          <small>
            {p.items.map((i) => `${i.cantidad}× ${buscarPlato(r, i.platoId)?.nombre}`).join(", ")}
          </small>
          <small className="num">
            {p.codigo} · {p.hora} · {bs(p.totalBs)}
          </small>
        </span>
        <span className="pastilla" data-estado={p.estado}>
          {NOMBRE[p.estado]}
        </span>
      </Link>
    );
  };

  return (
    <div ref={raiz} className={styles.pagina}>
      <h1 data-entra="" className={styles.tituloPagina}>
        Tus pedidos
      </h1>

      {(gasto.pedidos > 0 || gasto.pases > 0) && (
        <p data-entra="" className={styles.resumenGasto}>
          Llevas <strong className="num">{bs(gasto.totalBs)}</strong> en {gasto.pedidos} pedidos y{" "}
          {gasto.pases} pases.
        </p>
      )}

      {nuevos.length > 0 && (
        <section className={styles.seccion} aria-label="Avisos sin leer">
          <h2 className={styles.tituloSeccion}>Avisos ({nuevos.length})</h2>
          <ul className={`${styles.avisos} vidrio`}>
            {nuevos.map((a) => (
              <li key={a.id}>
                <Link href={`/app/pedidos/${a.pedido.id}`}>
                  {a.texto} · <span className="num">{a.pedido.codigo}</span>
                </Link>
              </li>
            ))}
          </ul>
          <button className={styles.enlaceBoton} onClick={marcarLeidos}>
            Marcar como leídos
          </button>
        </section>
      )}

      {mios.length === 0 && (
        <div data-vacio="" data-entra="" className={`${styles.estadoVacio} vidrio`}>
          <Isotipo tamano={88} />
          <h2>Todavía no pediste nada hoy</h2>
          <p>Elige un restaurante y asegura tu almuerzo antes de que se acabe.</p>
          <Link href="/app" className="btn btn-primario">
            Explorar restaurantes
          </Link>
        </div>
      )}

      {activos.length > 0 && (
        <section className={styles.seccion}>
          <h2 data-entra="" className={styles.tituloSeccion}>
            En curso
          </h2>
          <div className={styles.listaPedidos}>{activos.map(fila)}</div>
        </section>
      )}
      {anteriores.length > 0 && (
        <section className={styles.seccion}>
          <h2 data-entra="" className={styles.tituloSeccion}>
            Anteriores
          </h2>
          <div className={styles.listaPedidos}>{anteriores.map(fila)}</div>
        </section>
      )}
      {mios.length > 0 && (
        <Link href="/app" data-entra="" className={styles.enlaceVolver}>
          <Icono nombre="mas" tamano={18} /> Pedir otro almuerzo
        </Link>
      )}
    </div>
  );
}
