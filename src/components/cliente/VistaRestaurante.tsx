"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import {
  buscarPlato,
  buscarRestaurante,
  descuentoDe,
  disponible,
  paseActivo,
  pasesDelDia,
} from "@/domain/operaciones";
import { ahorro, ALMUERZOS, precioPase, precioPorAlmuerzo } from "@/domain/precios";
import type { Plato, Seccion, TipoPase } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Celebracion } from "./Celebracion";
import { useCarritoUI } from "./ShellCliente";
import styles from "./cliente.module.css";

type Pestana = "carta" | TipoPase;
const SECCIONES: Seccion[] = ["Almuerzos completos", "Segundos", "Sopas", "Bebidas"];

/** El plato "vuela" en arco desde la carta hasta la barra del carrito. */
function volarAlCarrito(origen: HTMLElement) {
  const destino = document.getElementById("barra-carrito");
  if (!destino || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = origen.getBoundingClientRect();
  const b = destino.getBoundingClientRect();
  const clon = origen.cloneNode(true) as HTMLElement;
  Object.assign(clon.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    zIndex: "90",
    pointerEvents: "none",
  });
  document.body.appendChild(clon);
  const dx = b.left + 40 - a.left - a.width / 2;
  const dy = b.top + b.height / 2 - a.top - a.height / 2;
  const tl = gsap.timeline({ onComplete: () => clon.remove() });
  tl.to(clon, { x: dx, duration: 0.75, ease: "power1.inOut" }, 0)
    .to(clon, { y: dy, duration: 0.75, ease: "back.in(1.4)" }, 0)
    .to(clon, { scale: 0.25, rotation: 200, duration: 0.75, ease: "power2.in" }, 0)
    .to(clon, { opacity: 0, duration: 0.15 }, 0.65);
}

export function VistaRestaurante({ id }: { id: string }) {
  const demo = useDemo();
  const { estado, usuario } = demo;
  const { abrir } = useCarritoUI();
  const params = useSearchParams();
  const r = buscarRestaurante(estado, id);
  const [pestana, setPestana] = useState<Pestana>(params.get("pase") ? "semanal" : "carta");
  const [contratado, setContratado] = useState<TipoPase | null>(null);
  const [cuotas, setCuotas] = useState<1 | 4>(1);
  const raiz = useRef<HTMLDivElement>(null);
  const segmento = useRef<HTMLDivElement>(null);
  const indicador = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const boton = segmento.current?.querySelector<HTMLElement>(`[data-pestana="${pestana}"]`);
    if (!boton || !indicador.current) return;
    gsap.to(indicador.current, {
      x: boton.offsetLeft,
      width: boton.offsetWidth,
      duration: 0.6,
      ease: "expo.out",
    });
  }, [pestana, r?.id]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        gsap.from("[data-plato-hero]", {
          scale: 0.6,
          rotation: -60,
          opacity: 0,
          duration: 1.4,
          ease: EASE.entrada,
        });
        entrar("[data-info]", { y: 40, opacity: 0, duration: 1, ease: EASE.entrada, delay: 0.15 });
        // Parallax: el plato de la portada gira y baja con el scroll.
        gsap.to("[data-plato-hero]", {
          rotation: 120,
          yPercent: 25,
          ease: "none",
          scrollTrigger: { trigger: "[data-portada]", start: "top top", end: "bottom top", scrub: 0.6 },
        });
      });
    },
    { scope: raiz, dependencies: [r?.id] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-panel] [data-entra]", {
          y: 24,
          opacity: 0,
          stagger: 0.05,
          duration: 0.7,
          ease: EASE.entrada,
        });
      });
    },
    { scope: raiz, dependencies: [pestana] },
  );

  if (!r) {
    return (
      <div className={styles.pagina}>
        <p className={styles.vacio}>No encontramos ese restaurante.</p>
        <Link href="/app" className="btn btn-borde">
          Volver
        </Link>
      </div>
    );
  }

  const destacado = r.platos.find((p) => p.popular) ?? r.platos[0];
  const base = buscarPlato(r, r.platoDefectoId)?.precioBs ?? 30;
  const pase = paseActivo(estado, usuario.id, r.id);
  const cupoLibre =
    r.cupoPasesDia - Math.max(...([0, 1, 2, 3, 4] as const).map((d) => pasesDelDia(estado, r.id, d)));
  const enCarrito = (platoId: string) =>
    estado.carrito?.restauranteId === r.id
      ? (estado.carrito.lineas.find((l) => l.platoId === platoId)?.cantidad ?? 0)
      : 0;

  const agregar = (plato: Plato, boton: HTMLElement) => {
    if (demo.agregarAlCarrito(r.id, plato.id)) {
      const ilustracion = boton.closest("[data-fila-plato]")?.querySelector<HTMLElement>("[data-mini]");
      if (ilustracion) volarAlCarrito(ilustracion);
      gsap.fromTo(boton, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    }
  };

  const contratar = async (tipo: TipoPase) => {
    if (await demo.contratar(r.id, tipo, tipo === "mensual" ? cuotas : 1)) setContratado(tipo);
  };
  const precio = (tipo: TipoPase) => precioPase(base, tipo, descuentoDe(r, tipo));
  const primerPago = (tipo: TipoPase) => precio(tipo) / (tipo === "mensual" ? cuotas : 1);

  return (
    <div ref={raiz} className={styles.restaurante}>
      <header
        data-portada=""
        className={styles.portadaGrande}
        style={{ background: `linear-gradient(135deg, ${r.colores[0]}, ${r.colores[1]})` }}
      >
        <Link href="/app" className={`${styles.volver} vidrio`} aria-label="Volver">
          <Icono nombre="atras" />
        </Link>
        <span className={styles.burbujaGrande} aria-hidden="true" />
        <div data-plato-hero="" className={styles.platoHero} aria-hidden="true">
          <IlustracionPlato colores={destacado.colores} semilla={destacado.id} tamano="100%" />
        </div>
      </header>

      <div className={styles.cuerpoRestaurante}>
        <section data-info="" className={`${styles.infoRestaurante} vidrio`}>
          <p className={styles.sobre}>
            {r.etiquetas.join(" · ")} · {r.zona}
          </p>
          <h1>{r.nombre}</h1>
          <p className={styles.descripcion}>{r.descripcion}</p>
          <div className={styles.datosRestaurante}>
            <span>
              <Icono nombre="estrella" tamano={16} /> <strong>{r.rating.toFixed(1)}</strong> ({r.resenas})
            </span>
            <span>
              <Icono nombre="reloj" tamano={16} /> {r.tiempoMin[0]}–{r.tiempoMin[1]} min
            </span>
            <span>
              <Icono nombre="ubicacion" tamano={16} /> {r.distanciaKm.toFixed(1)} km
            </span>
            <span>
              <Icono nombre={r.aceptaEntrega ? "moto" : "bolsa"} tamano={16} />{" "}
              {r.aceptaEntrega ? `Entrega ${bs(r.costoEntregaBs)}` : "Solo recoger"}
            </span>
          </div>
          {!r.abierto && (
            <p className={styles.aviso}>Este restaurante no está recibiendo pedidos en este momento.</p>
          )}
        </section>

        <div ref={segmento} className={`${styles.segmentoGrande} vidrio`} role="tablist">
          <span ref={indicador} className={styles.indicadorSegmento} aria-hidden="true" />
          {(
            [
              ["carta", "Carta"],
              ["semanal", "Pase semanal"],
              ["mensual", "Mensual"],
            ] as [Pestana, string][]
          ).map(([idP, texto]) => (
            <button
              key={idP}
              role="tab"
              data-pestana={idP}
              aria-selected={pestana === idP}
              className={pestana === idP ? styles.segGrandeActivo : undefined}
              onClick={() => setPestana(idP)}
            >
              {texto}
            </button>
          ))}
        </div>

        {pestana === "carta" ? (
          <div data-panel="" className={styles.carta}>
            {SECCIONES.map((seccion) => {
              const platos = r.platos.filter((p) => p.seccion === seccion);
              if (platos.length === 0) return null;
              return (
                <section key={seccion}>
                  <h2 data-entra="" className={styles.tituloSeccion}>
                    {seccion}
                  </h2>
                  <div className={styles.listaPlatos}>
                    {platos.map((p) => {
                      const hay = disponible(p) && r.abierto;
                      const cant = enCarrito(p.id);
                      return (
                        <article
                          key={p.id}
                          data-entra=""
                          data-fila-plato=""
                          className={`${styles.filaPlato} ${hay ? "" : styles.agotado}`}
                        >
                          <div className={styles.filaPlatoTexto}>
                            <div className={styles.filaPlatoNombre}>
                              <h3>{p.nombre}</h3>
                              {p.popular && (
                                <span className={styles.popular}>
                                  <Icono nombre="fuego" tamano={12} /> Popular
                                </span>
                              )}
                            </div>
                            <p>{p.descripcion}</p>
                            <p className={styles.filaPlatoPie}>
                              <strong className="num">{bs(p.precioBs)}</strong>
                              {!disponible(p) ? (
                                <span className={styles.textoAgotado}>Agotado por hoy</span>
                              ) : p.porcionesDisp <= 5 ? (
                                <span className={styles.textoPocas}>Quedan {p.porcionesDisp}</span>
                              ) : null}
                            </p>
                          </div>
                          <div className={styles.filaPlatoImagen}>
                            <div data-mini="" className={styles.mini}>
                              <IlustracionPlato colores={p.colores} semilla={p.id} tamano="100%" />
                            </div>
                            <button
                              className={`${styles.agregar} ${cant ? styles.agregarConCantidad : ""} vidrio`}
                              disabled={!hay}
                              onClick={(e) => agregar(p, e.currentTarget)}
                              aria-label={`Agregar ${p.nombre}`}
                            >
                              {cant ? (
                                <span className="num">{cant}</span>
                              ) : (
                                <Icono nombre="mas" tamano={18} />
                              )}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
            {estado.carrito?.restauranteId === r.id && (
              <button className={`btn btn-primario ${styles.verPedido}`} onClick={abrir}>
                Revisar pedido
              </button>
            )}
          </div>
        ) : (
          <div data-panel="" className={styles.panelPase}>
            <div data-entra="" className={styles.tarjetaPase}>
              <span className={styles.promoEtiqueta}>
                {pestana === "semanal" ? "Pase semanal" : "Suscripción mensual"}
              </span>
              <p className={styles.precioPase}>{bs(precio(pestana))}</p>
              <p>
                {ALMUERZOS[pestana]} almuerzos ·{" "}
                {bs(precioPorAlmuerzo(base, pestana, descuentoDe(r, pestana)))} cada uno · ahorras{" "}
                {bs(ahorro(base, pestana, descuentoDe(r, pestana)))}
              </p>
              <div className={styles.semanaPase}>
                {["L", "M", "M", "J", "V"].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
            </div>
            <ul data-entra="" className={`${styles.reglasPase} vidrio`}>
              <li>
                <Icono nombre="check" tamano={18} /> Tu porción queda reservada cada día de lunes a viernes.
              </li>
              <li>
                <Icono nombre="check" tamano={18} /> Elige tu plato hasta las {r.hlp}. Si no eliges, te toca{" "}
                {buscarPlato(r, r.platoDefectoId)?.nombre}.
              </li>
              <li>
                <Icono nombre="check" tamano={18} /> El precio queda fijo desde que contratas
                {pestana === "mensual" ? " y se revisa al renovar" : ""}.
              </li>
              <li>
                <Icono nombre="check" tamano={18} /> Si saltas un día, ese almuerzo no se cocina.
              </li>
            </ul>
            <div data-entra="" className={styles.accionPase}>
              <span className={styles.meta}>{Math.max(cupoLibre, 0)} cupos libres esta semana</span>
              {pestana === "mensual" && !pase && (
                <div className={styles.segmento}>
                  {([1, 4] as const).map((n) => (
                    <button
                      key={n}
                      className={cuotas === n ? styles.segActivo : undefined}
                      onClick={() => setCuotas(n)}
                    >
                      {n === 1 ? "Un solo pago" : "4 pagos semanales"}
                    </button>
                  ))}
                </div>
              )}
              {pase ? (
                <Link href="/app/pase" className="btn btn-sol">
                  Ya tienes un pase aquí · Ver mi semana
                </Link>
              ) : (
                <button
                  className="btn btn-primario"
                  disabled={cupoLibre <= 0 || !r.abierto}
                  onClick={() => contratar(pestana)}
                >
                  Contratar por {bs(primerPago(pestana))}
                  {pestana === "mensual" && cuotas === 4 ? " por semana" : ""}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {contratado && (
        <div className={styles.modalRaiz} role="dialog" aria-modal="true" aria-labelledby="pase-ok">
          <div className={styles.velo} onClick={() => setContratado(null)} />
          <div className={`${styles.modal} vidrio`}>
            <Celebracion />
            <h2 id="pase-ok">
              {contratado === "semanal" ? "Tu semana está asegurada" : "Tu mes está asegurado"}
            </h2>
            <p>
              Pagaste {bs(primerPago(contratado))} (pago simulado). {r.nombre} ya cuenta con tu porción.
            </p>
            <div className={styles.modalAcciones}>
              <Link href="/app/pase" className="btn btn-primario">
                Ver mi semana
              </Link>
              <button className="btn btn-borde" onClick={() => setContratado(null)}>
                Seguir aquí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
