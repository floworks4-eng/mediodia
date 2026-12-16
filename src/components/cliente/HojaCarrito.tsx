"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import type { MetodoPago, Modalidad } from "@/domain/tipos";
import { bs, nuevoId } from "@/lib/formato";
import { gsap, reducirMovimiento, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Contador } from "@/components/ui/Contador";
import styles from "./cliente.module.css";

/** Horarios de recojo desde la hora actual + tiempo de preparación, cada 15 minutos. */
function horarios(hora: string, minimoMin: number): string[] {
  const [h, m] = hora.split(":").map(Number);
  let t = Math.max(h * 60 + m + minimoMin, 12 * 60);
  t = Math.ceil(t / 15) * 15;
  return Array.from({ length: 4 }, (_, i) => {
    const x = t + i * 15;
    return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
  });
}

/** Hoja inferior para revisar y confirmar el pedido. Sube desde abajo con un velo detrás. */
export function HojaCarrito({ alCerrar }: { alCerrar: () => void }) {
  const demo = useDemo();
  const { estado } = demo;
  const router = useRouter();
  const raiz = useRef<HTMLDialogElement>(null);
  const carrito = estado.carrito;
  const r = carrito ? buscarRestaurante(estado, carrito.restauranteId) : undefined;
  const [enviando, setEnviando] = useState(false);
  const [modalidad, setModalidad] = useState<Modalidad>(r?.aceptaRecoger ? "recoger" : "entrega");
  const opciones = horarios(estado.reloj.hora, r?.tiempoMin[0] ?? 15);
  const [hora, setHora] = useState(opciones[0]);
  const [pago, setPago] = useState<MetodoPago>("qr");
  // Clave de idempotencia de este intento: un doble toque no crea dos pedidos.
  const [intento] = useState(nuevoId);

  const { contextSafe } = useGSAP(
    () => {
      const dialogo = raiz.current;
      if (!dialogo) return;
      dialogo.showModal();
      const limpiar = () => dialogo.close();
      if (reducirMovimiento()) return limpiar;
      gsap.fromTo("[data-velo]", { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo("[data-hoja]", { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "expo.out" });
      gsap.from("[data-linea-hoja]", { y: 20, opacity: 0, stagger: 0.05, duration: 0.5, delay: 0.2 });
      return limpiar;
    },
    { scope: raiz },
  );

  const cerrar = contextSafe(() => {
    if (reducirMovimiento()) return alCerrar();
    gsap.to("[data-velo]", { opacity: 0, duration: 0.3 });
    gsap.to("[data-hoja]", { yPercent: 100, duration: 0.45, ease: "power3.in", onComplete: alCerrar });
  });

  if (!carrito || !r) {
    return null;
  }

  const lineas = carrito.lineas
    .map((l) => ({ ...l, plato: buscarPlato(r, l.platoId)! }))
    .filter((l) => l.plato);
  const subtotal = lineas.reduce((s, l) => s + l.plato.precioBs * l.cantidad, 0);
  const entrega = modalidad === "entrega" ? r.costoEntregaBs : 0;

  const confirmar = async () => {
    // Un doble toque no debe mandar dos veces (T22); el servidor además ignora repetidos.
    if (enviando) return;
    setEnviando(true);
    const pedido = await demo.confirmarPedido({ modalidad, hora, pago, idempotencyKey: intento });
    if (pedido) {
      alCerrar();
      router.push(`/app/pedidos/${pedido.id}?nuevo=1`);
    } else setEnviando(false);
  };

  return (
    <dialog
      ref={raiz}
      className={styles.hojaRaiz}
      aria-labelledby="hoja-titulo"
      onCancel={(evento) => {
        evento.preventDefault();
        cerrar();
      }}
    >
      <div data-velo="" className={styles.velo} onClick={cerrar} />
      <div data-hoja="" className={`${styles.hoja} vidrio`}>
        <button className={styles.asa} onClick={cerrar} aria-label="Cerrar" />
        <header className={styles.hojaCabecera}>
          <div>
            <small>Tu pedido en</small>
            <h2 id="hoja-titulo">{r.nombre}</h2>
          </div>
          <button className={styles.botonIcono} onClick={cerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </header>

        <ul className={styles.lineasHoja}>
          {lineas.map((l) => (
            <li key={l.platoId} data-linea-hoja="">
              <IlustracionPlato colores={l.plato.colores} semilla={l.plato.id} tamano={52} />
              <span className={styles.lineaNombre}>
                <strong>{l.plato.nombre}</strong>
                <small className="num">{bs(l.plato.precioBs)}</small>
              </span>
              <span className={styles.stepper}>
                <button
                  onClick={() => demo.cambiarCantidad(l.platoId, l.cantidad - 1)}
                  aria-label={`Quitar ${l.plato.nombre}`}
                >
                  <Icono nombre="menos" tamano={16} />
                </button>
                <Contador valor={l.cantidad} />
                <button
                  onClick={() => demo.agregarAlCarrito(r.id, l.platoId)}
                  aria-label={`Agregar ${l.plato.nombre}`}
                >
                  <Icono nombre="mas" tamano={16} />
                </button>
              </span>
            </li>
          ))}
        </ul>

        <div data-linea-hoja="" className={styles.opcion}>
          <span>¿Cómo lo recibes?</span>
          <div className={styles.segmento}>
            <button
              className={modalidad === "recoger" ? styles.segActivo : undefined}
              disabled={!r.aceptaRecoger}
              onClick={() => setModalidad("recoger")}
            >
              <Icono nombre="bolsa" tamano={18} /> Recoger
            </button>
            <button
              className={modalidad === "entrega" ? styles.segActivo : undefined}
              disabled={!r.aceptaEntrega}
              onClick={() => setModalidad("entrega")}
            >
              <Icono nombre="moto" tamano={18} /> Entrega {r.aceptaEntrega ? bs(r.costoEntregaBs) : ""}
            </button>
          </div>
        </div>

        <div data-linea-hoja="" className={styles.opcion}>
          <span>Hora</span>
          <div className={styles.chips}>
            {opciones.map((h) => (
              <button
                key={h}
                className={`${styles.chip} ${hora === h ? styles.chipActivo : ""} num`}
                onClick={() => setHora(h)}
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        <div data-linea-hoja="" className={styles.opcion}>
          <span>Pago (simulado)</span>
          <div className={styles.segmento}>
            <button className={pago === "qr" ? styles.segActivo : undefined} onClick={() => setPago("qr")}>
              <Icono nombre="qr" tamano={18} /> QR
            </button>
            <button
              className={pago === "efectivo" ? styles.segActivo : undefined}
              onClick={() => setPago("efectivo")}
            >
              <Icono nombre="efectivo" tamano={18} /> Efectivo
            </button>
          </div>
        </div>

        <div data-linea-hoja="" className={styles.totales}>
          <span>Subtotal</span>
          <span className="num">{bs(subtotal)}</span>
          {entrega > 0 && (
            <>
              <span>Entrega</span>
              <span className="num">{bs(entrega)}</span>
            </>
          )}
          <strong>Total</strong>
          <strong className="num">
            <Contador valor={subtotal + entrega} formato={(n) => bs(Math.round(n))} />
          </strong>
        </div>

        <button data-linea-hoja="" className={`btn btn-primario ${styles.confirmar}`} onClick={confirmar} disabled={enviando}>
          Confirmar pedido · {bs(subtotal + entrega)}
        </button>
      </div>
    </dialog>
  );
}
