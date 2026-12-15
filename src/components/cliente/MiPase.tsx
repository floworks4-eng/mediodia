"use client";

import Link from "next/link";
import { useRef } from "react";
import { Isotipo } from "@/components/marca/Isotipo";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import {
  antesDeHlp,
  buscarPlato,
  buscarRestaurante,
  HORA_PARA_SALTAR,
  precioVigente,
} from "@/domain/operaciones";
import { DIAS, type Dia } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./cliente.module.css";

export function MiPase() {
  const { estado, usuario, elegir, saltar, reprogramar, fallarPago } = useDemo();
  const raiz = useRef<HTMLDivElement>(null);
  const pases = estado.pases.filter((p) => p.usuarioId === usuario.id);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-entra]", { y: 30, opacity: 0, stagger: 0.07, duration: 0.8, ease: EASE.entrada });
        entrar("[data-dia]", {
          y: 30,
          opacity: 0,
          rotateY: -25,
          stagger: 0.06,
          duration: 0.8,
          ease: EASE.entrada,
          delay: 0.2,
        });
        gsap.to("[data-vacio] [data-rayos]", {
          rotation: 360,
          svgOrigin: "60 60",
          duration: 24,
          ease: "none",
          repeat: -1,
        });
      });
    },
    { scope: raiz, dependencies: [usuario.id, pases.length] },
  );

  return (
    <div ref={raiz} className={styles.pagina}>
      <h1 data-entra="" className={styles.tituloPagina}>
        Mi pase
      </h1>

      {pases.length === 0 && (
        <div data-vacio="" data-entra="" className={`${styles.estadoVacio} vidrio`}>
          <Isotipo tamano={88} />
          <h2>Asegura tus almuerzos de la semana</h2>
          <p>
            Con un pase, tu restaurante te guarda la porción de lunes a viernes y pagas menos por almuerzo.
          </p>
          <Link href="/app" className="btn btn-primario">
            Elegir restaurante
          </Link>
        </div>
      )}

      {pases.map((pase) => {
        const r = buscarRestaurante(estado, pase.restauranteId)!;
        const defecto = buscarPlato(r, r.platoDefectoId)!;
        const usados = pase.creditos.filter((c) => c.estado !== "saltado" || c.movidoA !== undefined).length;
        const suspendido = pase.estado === "suspendido";
        const pagos = estado.pagos.filter((p) => p.paseId === pase.id);
        const pagados = pagos.filter((p) => p.estado === "pagado").length;
        return (
          <section key={pase.id} data-entra="" className={`${styles.bloquePase} vidrio`}>
            <header className={styles.bloquePaseCabecera}>
              <span
                className={styles.miniPedido}
                style={{ background: `linear-gradient(135deg, ${r.colores[0]}, ${r.colores[1]})` }}
              >
                <IlustracionPlato colores={defecto.colores} semilla={defecto.id} tamano="86%" />
              </span>
              <div>
                <p className={styles.sobre}>
                  {pase.tipo === "semanal" ? "Pase semanal" : "Suscripción mensual · semana 1 de 4"}
                </p>
                <h2>{r.nombre}</h2>
                <p className={styles.meta}>
                  Precio fijado <strong className="num">{bs(pase.precioPactadoBs)}</strong> · {usados}{" "}
                  almuerzos esta semana · elige hasta las {r.hlp}
                </p>
                <p className={styles.meta}>
                  {suspendido
                    ? "Suspendido por un pago fallido. No se reserva tu porción."
                    : `Pagos: ${pagados} de ${pagos.length}`}
                  {pase.tipo === "mensual" && (
                    <>
                      {" "}
                      · Renovación hoy: <span className="num">{bs(precioVigente(r, "mensual"))}</span>
                    </>
                  )}
                </p>
                {!suspendido && (
                  <button className={styles.enlaceBoton} onClick={() => fallarPago(pase.id)}>
                    Simular pago fallido
                  </button>
                )}
              </div>
            </header>
            <div className={styles.semanaGrilla}>
              {pase.creditos.map((c) => {
                const dia = c.dia as Dia;
                const abierto =
                  !suspendido &&
                  c.estado !== "saltado" &&
                  c.estado !== "consumido" &&
                  antesDeHlp(estado, r, dia);
                const recibidos = pase.creditos.filter((x) => x.movidoA === dia).length;
                const destinos = pase.creditos.filter(
                  (x) =>
                    x.estado !== "saltado" && x.estado !== "consumido" && antesDeHlp(estado, r, x.dia as Dia),
                );
                const puedeSaltar =
                  !recibidos && antesDeHlp(estado, { ...r, hlp: r.hls ?? HORA_PARA_SALTAR }, dia);
                const plato = c.platoId ? buscarPlato(r, c.platoId) : defecto;
                const hoy = dia === estado.reloj.dia;
                return (
                  <article
                    key={dia}
                    data-dia=""
                    className={`${styles.dia} ${hoy ? styles.diaHoy : ""} ${c.estado === "saltado" ? styles.diaSaltado : ""}`}
                  >
                    <header>
                      <strong>{DIAS[dia]}</strong>
                      {hoy && <span className={styles.hoy}>Hoy</span>}
                    </header>
                    {c.estado === "saltado" ? (
                      <>
                        <p className={styles.diaPlato}>Sin almuerzo</p>
                        {c.movidoA !== undefined ? (
                          <small className={styles.meta}>Pasó al {DIAS[c.movidoA]}</small>
                        ) : (
                          !suspendido &&
                          dia >= estado.reloj.dia &&
                          destinos.length > 0 && (
                            <div className={styles.diaAcciones}>
                              <label className="sr-only" htmlFor={`${pase.id}-${dia}-mover`}>
                                Reprogramar el almuerzo del {DIAS[dia]}
                              </label>
                              <select
                                id={`${pase.id}-${dia}-mover`}
                                value=""
                                onChange={(e) =>
                                  e.target.value && reprogramar(pase.id, dia, Number(e.target.value) as Dia)
                                }
                              >
                                <option value="">Reprogramar a…</option>
                                {destinos.map((x) => (
                                  <option key={x.dia} value={x.dia}>
                                    {DIAS[x.dia]}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )
                        )}
                      </>
                    ) : (
                      <>
                        {plato && <IlustracionPlato colores={plato.colores} semilla={plato.id} tamano={64} />}
                        <p className={styles.diaPlato}>{plato?.nombre}</p>
                        <small className={styles.meta}>
                          {c.platoId ? "Elegido por ti" : "Plato por defecto"}
                          {recibidos > 0 && ` · +${recibidos} reprogramado`}
                        </small>
                      </>
                    )}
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
                          {r.platos
                            .filter((p) => p.seccion !== "Bebidas")
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nombre}
                              </option>
                            ))}
                        </select>
                        {puedeSaltar && (
                          <button className={styles.enlaceBoton} onClick={() => saltar(pase.id, dia)}>
                            Saltar este día
                          </button>
                        )}
                      </div>
                    ) : (
                      c.estado !== "saltado" && (
                        <small className={styles.cerradoDia}>
                          <Icono nombre="reloj" tamano={14} /> Cerrado desde las {r.hlp}
                        </small>
                      )
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
