"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { buscarPlato, buscarRestaurante, paseActivo, pasesDelDia } from "@/domain/operaciones";
import { ahorro, ALMUERZOS, precioPase, precioPorAlmuerzo, totalPedido } from "@/domain/precios";
import type { Modalidad, TipoPase } from "@/domain/tipos";
import { bs, nuevoId } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP, entrar } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Contador } from "@/components/ui/Contador";
import { Exito } from "./Exito";
import styles from "./app.module.css";

type Pestana = "hoy" | TipoPase;
const PESTANAS: { id: Pestana; texto: string }[] = [
  { id: "hoy", texto: "Pedir hoy" },
  { id: "semanal", texto: "Pase semanal" },
  { id: "mensual", texto: "Mensual" },
];

export function DetalleRestaurante({ id }: { id: string }) {
  const { estado, usuario, pedir, contratar, listo } = useDemo();
  const r = buscarRestaurante(estado, id);
  const [pestana, setPestana] = useState<Pestana>("hoy");
  const [platoId, setPlatoId] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [modalidad, setModalidad] = useState<Modalidad>("recoger");
  const [exito, setExito] = useState<{ titulo: string; texto: string } | null>(null);
  // Clave de idempotencia por intento: se renueva solo después de un pedido exitoso.
  const [intento, setIntento] = useState(() => nuevoId());
  const raiz = useRef<HTMLDivElement>(null);
  const indicador = useRef<HTMLSpanElement>(null);
  const segmento = useRef<HTMLDivElement>(null);

  // El indicador de la pestaña activa se desliza hasta el botón elegido.
  useLayoutEffect(() => {
    const boton = segmento.current?.querySelector<HTMLElement>(`[data-pestana="${pestana}"]`);
    if (!boton || !indicador.current) return;
    gsap.to(indicador.current, {
      x: boton.offsetLeft,
      width: boton.offsetWidth,
      duration: 0.55,
      ease: EASE.rebote,
    });
  }, [pestana, listo]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-panel-pestana] > *", {
          y: 20,
          opacity: 0,
          stagger: 0.05,
          duration: 0.6,
          ease: EASE.entrada,
        });
      });
    },
    { scope: raiz, dependencies: [pestana] },
  );

  if (!r) {
    return (
      <div className={styles.pagina}>
        <p className={styles.vacio}>Restaurante no encontrado.</p>
        <Link href="/menus" className="btn btn-borde">
          Volver a menús
        </Link>
      </div>
    );
  }

  const elegido = buscarPlato(r, platoId ?? "") ?? r.platos.find((p) => !p.agotado && p.porcionesDisp > 0);
  const costoEntrega = modalidad === "entrega" ? r.costoEntregaBs : 0;
  const total = elegido ? totalPedido(elegido.precioBs, cantidad, costoEntrega) : 0;
  const base = buscarPlato(r, r.platoDefectoId)?.precioBs ?? 30;
  const pase = paseActivo(estado, usuario.id, r.id);
  const cupoLibre =
    r.cupoPasesDia - Math.max(...([0, 1, 2, 3, 4] as const).map((d) => pasesDelDia(estado, r.id, d)));
  const esRestaurante = usuario.rol === "restaurante";

  const confirmarPedido = () => {
    if (!elegido) return;
    const ok = pedir({
      restauranteId: r.id,
      platoId: elegido.id,
      cantidad,
      modalidad,
      idempotencyKey: intento,
    });
    if (ok) {
      setIntento(nuevoId());
      setExito({
        titulo: "Pedido enviado",
        texto: `${cantidad} × ${elegido.nombre} en ${r.nombre}. Te avisamos cuando el restaurante lo confirme.`,
      });
    }
  };

  const confirmarPase = (tipo: TipoPase) => {
    if (contratar(r.id, tipo)) {
      setExito({
        titulo: tipo === "semanal" ? "Pase semanal activo" : "Suscripción activa",
        texto: `Pagaste ${bs(precioPase(base, tipo))} (pago simulado). Tu almuerzo está reservado de lunes a viernes.`,
      });
    }
  };

  return (
    <div ref={raiz} className={styles.pagina}>
      <Link href="/menus" className={styles.volver}>
        ← Menús
      </Link>
      <header className={styles.detalleCabecera}>
        <p className={styles.sobretitulo}>
          {r.zona} · {r.direccion}
        </p>
        <h1>{r.nombre}</h1>
        <p className={styles.bajada}>{r.descripcion}</p>
        <div className={styles.etiquetas}>
          <span className={styles.etiquetaChica}>Hora límite {r.hlp}</span>
          {r.aceptaRecoger && <span className={styles.etiquetaChica}>Recoger</span>}
          {r.aceptaEntrega && <span className={styles.etiquetaChica}>Entrega {bs(r.costoEntregaBs)}</span>}
        </div>
      </header>

      <div ref={segmento} className={styles.pestanas} role="tablist">
        <span ref={indicador} className={styles.indicador} aria-hidden="true" />
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            role="tab"
            data-pestana={p.id}
            aria-selected={pestana === p.id}
            className={pestana === p.id ? styles.pestanaActiva : undefined}
            onClick={() => setPestana(p.id)}
          >
            {p.texto}
          </button>
        ))}
      </div>

      {pestana === "hoy" ? (
        <div data-panel-pestana="" className={styles.columnas}>
          <div className={styles.listaPlatos} role="radiogroup" aria-label="Plato">
            {r.platos.map((p) => {
              const sinStock = p.agotado || p.porcionesDisp === 0;
              const activo = elegido?.id === p.id;
              return (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={activo}
                  disabled={sinStock}
                  className={`${styles.plato} ${activo ? styles.platoActivo : ""}`}
                  onClick={() => {
                    setPlatoId(p.id);
                    setCantidad((c) => Math.min(c, p.porcionesDisp));
                  }}
                >
                  <span className={styles.radio} aria-hidden="true" />
                  <span className={styles.platoTexto}>
                    <strong>{p.nombre}</strong>
                    <small>{p.descripcion}</small>
                  </span>
                  <span className={styles.platoPrecio}>
                    <strong className="num">{bs(p.precioBs)}</strong>
                    {sinStock ? (
                      <span className="pastilla" data-estado="agotado">
                        Agotado
                      </span>
                    ) : (
                      <small className={`num ${p.porcionesDisp <= 5 ? styles.pocas : ""}`}>
                        Quedan {p.porcionesDisp}
                      </small>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <aside className={styles.resumen}>
            <h2>Tu pedido</h2>
            <div className={styles.filaResumen}>
              <span>Cantidad</span>
              <div className={styles.stepper}>
                <button onClick={() => setCantidad((c) => Math.max(1, c - 1))} aria-label="Menos">
                  −
                </button>
                <Contador valor={cantidad} />
                <button
                  onClick={() => setCantidad((c) => Math.min(5, elegido?.porcionesDisp ?? 1, c + 1))}
                  aria-label="Más"
                >
                  +
                </button>
              </div>
            </div>
            <div className={styles.filaResumen}>
              <span>Modalidad</span>
              <div className={styles.segmentoChico}>
                {(["recoger", "entrega"] as Modalidad[]).map((m) => (
                  <button
                    key={m}
                    disabled={m === "entrega" ? !r.aceptaEntrega : !r.aceptaRecoger}
                    className={modalidad === m ? styles.segActivo : undefined}
                    onClick={() => setModalidad(m)}
                  >
                    {m === "recoger" ? "Recoger" : "Entrega"}
                  </button>
                ))}
              </div>
            </div>
            {costoEntrega > 0 && (
              <div className={styles.filaResumen}>
                <span>Entrega</span>
                <span className="num">{bs(costoEntrega)}</span>
              </div>
            )}
            <div className={`${styles.filaResumen} ${styles.total}`}>
              <span>Total</span>
              <Contador valor={total} formato={(n) => bs(Math.round(n * 100) / 100)} />
            </div>
            <button
              className="btn btn-primario"
              disabled={!elegido || esRestaurante}
              onClick={confirmarPedido}
            >
              Confirmar pedido
            </button>
            <p className={styles.letraChica}>
              {esRestaurante
                ? "Cambia a un usuario oficinista en el modo demo para pedir."
                : "Pago simulado al recoger. El restaurante confirma tu pedido."}
            </p>
          </aside>
        </div>
      ) : (
        <div data-panel-pestana="" className={styles.columnas}>
          <div className={styles.paseInfo}>
            <p className={styles.paseGrande}>
              <Contador valor={precioPase(base, pestana)} formato={(n) => bs(Math.round(n))} />
            </p>
            <p className={styles.bajada}>
              {ALMUERZOS[pestana]} almuerzos · {bs(precioPorAlmuerzo(base, pestana))} cada uno · ahorras{" "}
              {bs(ahorro(base, pestana))}
            </p>
            <div className={styles.semana}>
              {["Lun", "Mar", "Mié", "Jue", "Vie"].map((d) => (
                <span key={d} className={styles.diaPase}>
                  <i />
                  {d}
                </span>
              ))}
            </div>
            <ul className={styles.reglas}>
              <li>
                El precio queda fijo desde que contratas
                {pestana === "mensual" ? " y se revisa al renovar" : ""}.
              </li>
              <li>
                Elige tu plato cada día hasta las {r.hlp}. Si no eliges, te toca el plato por defecto:{" "}
                <strong>{buscarPlato(r, r.platoDefectoId)?.nombre}</strong>.
              </li>
              <li>Si saltas un día, ese almuerzo no se cocina y no se reprograma.</li>
              {pestana === "mensual" && <li>Son 4 semanas; en esta demo se muestra la primera.</li>}
            </ul>
          </div>
          <aside className={styles.resumen}>
            <h2>{pestana === "semanal" ? "Pase semanal" : "Suscripción mensual"}</h2>
            <div className={styles.filaResumen}>
              <span>Cupo del restaurante</span>
              <span className="num">{Math.max(cupoLibre, 0)} libres</span>
            </div>
            <div className={`${styles.filaResumen} ${styles.total}`}>
              <span>Total</span>
              <span className="num">{bs(precioPase(base, pestana))}</span>
            </div>
            {pase ? (
              <Link href="/mis-almuerzos" className="btn btn-sol">
                Ya tienes un pase aquí · Ver semana
              </Link>
            ) : (
              <button
                className="btn btn-primario"
                disabled={esRestaurante || cupoLibre <= 0}
                onClick={() => confirmarPase(pestana)}
              >
                Contratar y pagar
              </button>
            )}
            <p className={styles.letraChica}>Pago simulado (QR o transferencia en la versión real).</p>
          </aside>
        </div>
      )}

      {exito && <Exito {...exito} alCerrar={() => setExito(null)} />}
    </div>
  );
}
