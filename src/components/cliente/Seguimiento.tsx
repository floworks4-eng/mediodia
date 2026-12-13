"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import type { EstadoPedido } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Celebracion } from "./Celebracion";
import styles from "./cliente.module.css";

const PASOS: { estado: EstadoPedido; titulo: string; texto: string }[] = [
  { estado: "pendiente", titulo: "Enviado", texto: "Esperando que el restaurante lo acepte" },
  { estado: "confirmado", titulo: "En la cocina", texto: "Tu porción ya está separada" },
  { estado: "listo", titulo: "Listo", texto: "Tu almuerzo te espera" },
  { estado: "entregado", titulo: "Entregado", texto: "¡Buen provecho!" },
];

const AVANCE: Partial<Record<EstadoPedido, number>> = {
  pendiente: 0.12,
  confirmado: 0.42,
  listo: 0.78,
  entregado: 1,
};

/**
 * Seguimiento del pedido: un sol recorre el arco del cielo desde que lo
 * envías (amanecer) hasta que está listo (mediodía).
 */
export function Seguimiento({ id }: { id: string }) {
  const { estado, cancelar } = useDemo();
  const params = useSearchParams();
  const raiz = useRef<HTMLDivElement>(null);
  const pedido = estado.pedidos.find((p) => p.id === id);
  const avance = pedido ? (AVANCE[pedido.estado] ?? 0) : 0;
  const nuevo = params.get("nuevo") === "1";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-entra]", {
          y: 26,
          opacity: 0,
          stagger: 0.07,
          duration: 0.8,
          ease: EASE.entrada,
          delay: nuevo ? 0.5 : 0,
        });
      });
    },
    { scope: raiz },
  );

  // El sol avanza por el arco hasta el estado actual; el trazo del cielo lo acompaña.
  useGSAP(
    () => {
      if (!pedido) return;
      gsap.to("[data-sol-cielo]", {
        motionPath: {
          path: "[data-arco]",
          align: "[data-arco]",
          alignOrigin: [0.5, 0.5],
          start: 0,
          end: avance,
        },
        duration: 1.6,
        ease: "power3.inOut",
      });
      gsap.to("[data-arco-lleno]", { drawSVG: `0% ${avance * 100}%`, duration: 1.6, ease: "power3.inOut" });
      gsap.to("[data-sol-cielo] [data-rayos]", {
        rotation: "+=360",
        svgOrigin: "60 60",
        duration: 1.6,
        ease: "power3.inOut",
      });
    },
    { scope: raiz, dependencies: [avance] },
  );

  if (!pedido) {
    return (
      <div className={styles.pagina}>
        <p className={styles.vacio}>No encontramos ese pedido.</p>
        <Link href="/app/pedidos" className="btn btn-borde">
          Ver mis pedidos
        </Link>
      </div>
    );
  }

  const r = buscarRestaurante(estado, pedido.restauranteId)!;
  const indice = PASOS.findIndex((p) => p.estado === pedido.estado);
  const terminado = pedido.estado === "rechazado" || pedido.estado === "cancelado";

  return (
    <div ref={raiz} className={styles.pagina}>
      <Link href="/app/pedidos" className={styles.enlaceVolver}>
        <Icono nombre="atras" tamano={18} /> Mis pedidos
      </Link>

      {nuevo && !terminado && pedido.estado === "pendiente" && (
        <div className={styles.cabeceraNuevo}>
          <Celebracion tamano={92} />
          <h1>¡Pedido enviado!</h1>
        </div>
      )}

      <section data-entra="" className={`${styles.cielo} vidrio`}>
        <div className={styles.cieloCabecera}>
          <div>
            <p className={styles.sobre}>{r.nombre}</p>
            <h2>
              {terminado
                ? pedido.estado === "cancelado"
                  ? "Pedido cancelado"
                  : "No se pudo preparar"
                : PASOS[indice].texto}
            </h2>
          </div>
          <div className={styles.codigo}>
            <small>Código</small>
            <strong>{pedido.codigo}</strong>
          </div>
        </div>
        {!terminado && (
          <svg viewBox="0 0 360 170" className={styles.arcoSvg} aria-hidden="true">
            <path
              data-arco=""
              d="M24 160 A156 156 0 0 1 336 160"
              fill="none"
              stroke="rgb(17 17 17 / 0.1)"
              strokeWidth="3"
              strokeDasharray="2 8"
              strokeLinecap="round"
            />
            <path
              data-arco-lleno=""
              d="M24 160 A156 156 0 0 1 336 160"
              fill="none"
              stroke="var(--sol)"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ strokeDasharray: "0 1000" }}
            />
            <line x1="0" y1="160" x2="360" y2="160" stroke="rgb(17 17 17 / 0.12)" strokeWidth="1.5" />
            <g data-sol-cielo="">
              <svg x="-22" y="-22" width="44" height="44" viewBox="0 0 120 120" overflow="visible">
                <g data-rayos="" stroke="var(--tinta)" strokeWidth="7" strokeLinecap="round">
                  {Array.from({ length: 8 }, (_, i) => {
                    const a = (i * Math.PI) / 4;
                    return (
                      <line
                        key={i}
                        x1={(60 + Math.cos(a) * 36).toFixed(2)}
                        y1={(60 + Math.sin(a) * 36).toFixed(2)}
                        x2={(60 + Math.cos(a) * 52).toFixed(2)}
                        y2={(60 + Math.sin(a) * 52).toFixed(2)}
                      />
                    );
                  })}
                </g>
                <circle cx="60" cy="60" r="24" fill="var(--sol)" stroke="var(--tinta)" strokeWidth="4" />
              </svg>
            </g>
          </svg>
        )}
        {terminado ? (
          <p className={styles.aviso}>{pedido.motivo}. No se te cobró nada.</p>
        ) : (
          <ol className={styles.pasos}>
            {PASOS.map((p, i) => (
              <li key={p.estado} className={i <= indice ? styles.pasoHecho : undefined}>
                <span className={styles.pasoPunto}>
                  {i < indice ? <Icono nombre="check" tamano={14} /> : null}
                </span>
                {p.titulo}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section data-entra="" className={`${styles.detallePedido} vidrio`}>
        <h3>Detalle</h3>
        <ul>
          {pedido.items.map((i) => {
            const plato = buscarPlato(r, i.platoId);
            return (
              <li key={i.platoId}>
                {plato && <IlustracionPlato colores={plato.colores} semilla={plato.id} tamano={40} />}
                <span>
                  {i.cantidad} × {plato?.nombre}
                </span>
                <span className="num">{bs(i.cantidad * i.precioBs)}</span>
              </li>
            );
          })}
        </ul>
        <dl className={styles.resumenPedido}>
          <dt>{pedido.modalidad === "recoger" ? "Recoges en" : "Entrega en"}</dt>
          <dd>{pedido.modalidad === "recoger" ? r.direccion : "Tu oficina"}</dd>
          <dt>Hora</dt>
          <dd className="num">{pedido.hora}</dd>
          <dt>Pago</dt>
          <dd>{pedido.pago === "qr" ? "QR (simulado)" : "Efectivo al recoger"}</dd>
          <dt>Total</dt>
          <dd className="num">
            <strong>{bs(pedido.totalBs)}</strong>
          </dd>
        </dl>
        {pedido.estado === "pendiente" && (
          <div className={styles.accionesPedido}>
            <button className="btn btn-borde btn-chico" onClick={() => cancelar(pedido.id)}>
              Cancelar pedido
            </button>
            <Link href="/negocio/pedidos" className={styles.enlaceDemo}>
              Demo: abrir el panel del restaurante →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
