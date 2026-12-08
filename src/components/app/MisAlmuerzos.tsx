"use client";

import Link from "next/link";
import { useRef } from "react";
import { Isotipo } from "@/components/marca/Isotipo";
import { antesDeHlp, buscarPlato, buscarRestaurante } from "@/domain/operaciones";
import { DIAS, type Dia, type EstadoPedido } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, gsap, MOVIMIENTO_COMPLETO, useGSAP, entrar } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./app.module.css";

const PASOS: EstadoPedido[] = ["pendiente", "confirmado", "listo", "entregado"];
const NOMBRE_ESTADO: Record<EstadoPedido, string> = {
  pendiente: "Esperando al restaurante",
  confirmado: "Confirmado",
  listo: "Listo para recoger",
  entregado: "Entregado",
  rechazado: "Rechazado",
};

export function MisAlmuerzos() {
  const { estado, usuario, elegir, saltar } = useDemo();
  const raiz = useRef<HTMLDivElement>(null);
  const pases = estado.pases.filter((p) => p.usuarioId === usuario.id);
  const pedidos = estado.pedidos.filter((p) => p.usuarioId === usuario.id);
  const firmaPedidos = pedidos.map((p) => p.estado).join();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-entra]", { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: EASE.entrada });
        entrar("[data-dia-pase]", {
          y: 30,
          opacity: 0,
          rotateY: -30,
          stagger: 0.06,
          duration: 0.8,
          ease: EASE.entrada,
          delay: 0.2,
        });
        gsap.to("[data-vacio] [data-rayos]", { rotation: 360, duration: 24, ease: "none", repeat: -1 });
      });
    },
    { scope: raiz, dependencies: [usuario.id] },
  );

  // Las barras de progreso avanzan cuando cambia el estado de un pedido.
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-avance]").forEach((barra) => {
        gsap.to(barra, { scaleX: Number(barra.dataset.avance), duration: 1, ease: EASE.suave });
      });
    },
    { scope: raiz, dependencies: [firmaPedidos] },
  );

  if (usuario.rol === "restaurante") {
    return (
      <div className={styles.pagina}>
        <p className={styles.vacio}>
          Estás viendo la demo como restaurante. Abre el modo demo y elige un oficinista.
        </p>
      </div>
    );
  }

  return (
    <div ref={raiz} className={styles.pagina}>
      <header className={styles.paginaCabecera}>
        <p data-entra="" className={styles.sobretitulo}>
          {usuario.nombre} · {usuario.detalle}
        </p>
        <h1 data-entra="">Mis almuerzos</h1>
      </header>

      {pases.length === 0 && pedidos.length === 0 && (
        <div data-vacio="" data-entra="" className={styles.estadoVacio}>
          <Isotipo tamano={96} />
          <h2>Todavía no reservaste nada</h2>
          <p>Elige un restaurante y asegura tu almuerzo de hoy o de toda la semana.</p>
          <Link href="/menus" className="btn btn-primario">
            Ver menús de hoy
          </Link>
        </div>
      )}

      {pases.map((pase) => {
        const r = buscarRestaurante(estado, pase.restauranteId)!;
        const defecto = buscarPlato(r, r.platoDefectoId)!;
        return (
          <section key={pase.id} data-entra="" className={styles.bloque}>
            <div className={styles.bloqueCabecera}>
              <div>
                <p className={styles.sobretitulo}>
                  {pase.tipo === "semanal" ? "Pase semanal" : "Suscripción mensual · semana 1 de 4"}
                </p>
                <h2>{r.nombre}</h2>
              </div>
              <span className={styles.precioPactado}>
                Precio fijado <strong className="num">{bs(pase.precioPactadoBs)}</strong>
              </span>
            </div>
            <div className={styles.semanaGrilla}>
              {pase.creditos.map((c) => {
                const dia = c.dia as Dia;
                const abierto =
                  c.estado !== "saltado" && c.estado !== "consumido" && antesDeHlp(estado, r, dia);
                const plato = c.platoId ? buscarPlato(r, c.platoId) : defecto;
                const hoy = dia === estado.reloj.dia;
                return (
                  <article
                    key={dia}
                    data-dia-pase=""
                    className={`${styles.diaTarjeta} ${hoy ? styles.diaHoy : ""} ${c.estado === "saltado" ? styles.diaSaltado : ""}`}
                  >
                    <header>
                      <strong>{DIAS[dia]}</strong>
                      {hoy && <span className={styles.hoyPunto}>Hoy</span>}
                    </header>
                    <p className={styles.diaPlato}>
                      {c.estado === "saltado" ? "Día saltado" : plato?.nombre}
                    </p>
                    <span className="pastilla" data-estado={c.estado}>
                      {c.estado === "saltado" ? "No se cocina" : c.platoId ? "Elegido" : "Por defecto"}
                    </span>
                    {abierto ? (
                      <div className={styles.diaAcciones}>
                        <label className="sr-only" htmlFor={`${pase.id}-${dia}`}>
                          Plato del {DIAS[dia]}
                        </label>
                        <select
                          id={`${pase.id}-${dia}`}
                          value={c.platoId ?? ""}
                          onChange={(e) => e.target.value && elegir(pase.id, dia, e.target.value)}
                        >
                          <option value="">Cambiar plato…</option>
                          {r.platos.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}
                            </option>
                          ))}
                        </select>
                        <button className={styles.enlaceBoton} onClick={() => saltar(pase.id, dia)}>
                          Saltar día
                        </button>
                      </div>
                    ) : (
                      c.estado !== "saltado" && <p className={styles.letraChica}>Cerrado desde las {r.hlp}</p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {pedidos.length > 0 && (
        <section data-entra="" className={styles.bloque}>
          <div className={styles.bloqueCabecera}>
            <h2>Pedidos del día</h2>
          </div>
          <div className={styles.listaPedidos}>
            {pedidos.map((p) => {
              const r = buscarRestaurante(estado, p.restauranteId)!;
              const plato = buscarPlato(r, p.platoId)!;
              const paso = PASOS.indexOf(p.estado);
              return (
                <article key={p.id} className={styles.pedido}>
                  <div className={styles.pedidoCabecera}>
                    <div>
                      <strong>
                        {p.cantidad} × {plato.nombre}
                      </strong>
                      <small>
                        {r.nombre} · {p.modalidad === "recoger" ? "Recoger" : "Entrega"} ·{" "}
                        <span className="num">{bs(p.totalBs)}</span>
                      </small>
                    </div>
                    <span className="pastilla" data-estado={p.estado}>
                      {NOMBRE_ESTADO[p.estado]}
                    </span>
                  </div>
                  {p.estado === "rechazado" ? (
                    <p className={styles.letraChica}>Motivo: {p.motivo}. No se te cobró nada.</p>
                  ) : (
                    <div className={styles.seguimiento}>
                      <div className={styles.pista}>
                        <span data-avance={paso / (PASOS.length - 1)} className={styles.pistaRelleno} />
                      </div>
                      <ol>
                        {PASOS.map((s, i) => (
                          <li key={s} className={i <= paso ? styles.pasoHecho : undefined}>
                            {NOMBRE_ESTADO[s].split(" ")[0]}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
