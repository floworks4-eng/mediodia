"use client";

import Link from "next/link";
import { useRef } from "react";
import { Contador } from "@/components/ui/Contador";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { metricas, TASA_COMISION } from "@/domain/metricas";
import { buscarRestaurante, produccion } from "@/domain/operaciones";
import { bs } from "@/lib/formato";
import { EASE, entrar, gsap, MOVIMIENTO_COMPLETO, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { Anillo, Barras, Linea } from "./Graficos";
import styles from "./negocio.module.css";

const bsEntero = (n: number) => bs(Math.round(n));

export function Resumen() {
  const demo = useDemo();
  const { estado } = demo;
  const r = buscarRestaurante(estado, estado.restauranteActivoId)!;
  const m = metricas(estado, r.id)!;
  const raiz = useRef<HTMLDivElement>(null);
  const porCocinar = produccion(estado, r.id, estado.reloj.dia).filter((l) => l.total > 0);
  const maxTop = Math.max(1, ...m.topPlatos.map((t) => t.cantidad));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-tarjeta]", { y: 30, opacity: 0, stagger: 0.05, duration: 0.8, ease: EASE.entrada });
        gsap.fromTo(
          "[data-top]",
          { scaleX: 0 },
          { scaleX: 1, transformOrigin: "0 50%", stagger: 0.08, duration: 1, ease: EASE.suave, delay: 0.3 },
        );
      });
    },
    { scope: raiz, dependencies: [r.id] },
  );

  const flujo = [
    { texto: "Nuevos", valor: m.pendientes, destacado: m.pendientes > 0 },
    { texto: "En cocina", valor: m.enPreparacion },
    { texto: "Listos", valor: m.listos },
    { texto: "Entregados", valor: m.entregados },
  ];

  return (
    <div ref={raiz} className={styles.resumen}>
      <section className={styles.kpis}>
        <article data-tarjeta="" className={`${styles.kpi} ${styles.kpiOscuro}`}>
          <span className={styles.kpiTitulo}>Ventas de hoy</span>
          <Contador valor={m.ventasBs} formato={bsEntero} className={styles.kpiNumero} />
          {m.variacionVsAyer !== null && (
            <span className={m.variacionVsAyer >= 0 ? styles.subida : styles.bajada}>
              <Icono nombre="tendencia" tamano={14} /> {m.variacionVsAyer >= 0 ? "+" : ""}
              {m.variacionVsAyer}% vs. el lunes pasado a esta hora
            </span>
          )}
        </article>
        <article data-tarjeta="" className={styles.kpi}>
          <span className={styles.kpiTitulo}>Pedidos</span>
          <Contador valor={m.pedidos} className={styles.kpiNumero} />
          <span className={styles.kpiNota}>{m.clientesUnicos} clientes distintos</span>
        </article>
        <article data-tarjeta="" className={styles.kpi}>
          <span className={styles.kpiTitulo}>Ticket promedio</span>
          <Contador
            valor={m.ticketPromedioBs}
            formato={(n) => bs(Math.round(n * 10) / 10)}
            className={styles.kpiNumero}
          />
          <span className={styles.kpiNota}>por pedido</span>
        </article>
        <article data-tarjeta="" className={styles.kpi}>
          <span className={styles.kpiTitulo}>Neto para ti</span>
          <Contador valor={m.netoBs} formato={bsEntero} className={styles.kpiNumero} />
          <span className={styles.kpiNota}>
            después de la comisión ({Math.round(TASA_COMISION * 100)} %: {bs(m.comisionBs)})
          </span>
        </article>
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.flujo}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>En este momento</h2>
          <Link href="/negocio/pedidos" className={styles.enlace}>
            Ir a pedidos <Icono nombre="flecha" tamano={16} />
          </Link>
        </div>
        <div className={styles.flujoPasos}>
          {flujo.map((f) => (
            <Link
              key={f.texto}
              href="/negocio/pedidos"
              className={`${styles.flujoPaso} ${f.destacado ? styles.flujoDestacado : ""}`}
            >
              <Contador valor={f.valor} className={styles.flujoNumero} />
              <span>{f.texto}</span>
            </Link>
          ))}
        </div>
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.horas}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Ventas por hora</h2>
          <span className={styles.nota}>Hoy</span>
        </div>
        <Barras datos={m.porHora.map((h) => ({ etiqueta: h.hora, valor: h.ventasBs }))} formato={bsEntero} />
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.porciones}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Porciones de hoy</h2>
        </div>
        <Anillo valor={m.porcionesVendidas} total={m.porcionesTotales} etiqueta="vendidas" />
        <p className={styles.nota}>
          <strong className="num">{m.porcionesVendidas}</strong> de {m.porcionesTotales} preparadas · cocinar
          hoy: <strong className="num">{m.cocinarHoy}</strong> (pedidos + pases)
        </p>
        <ul className={styles.cocinar} aria-label="Porciones por cocinar, por plato">
          {porCocinar.map((l) => (
            <li key={l.plato.id}>
              <span>
                {l.plato.nombre}
                <small>
                  {l.sueltos} {l.sueltos === 1 ? "suelta" : "sueltas"} · {l.pases} de pases
                </small>
              </span>
              <strong className="num">{l.total}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.semana}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Últimos días</h2>
          <span className={styles.nota}>Ventas en Bs</span>
        </div>
        <Linea datos={m.semana.map((d) => ({ etiqueta: d.dia, valor: d.ventasBs }))} formato={bsEntero} />
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.top}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Lo más pedido</h2>
          <Link href="/negocio/carta" className={styles.enlace}>
            Carta <Icono nombre="flecha" tamano={16} />
          </Link>
        </div>
        <ul className={styles.listaTop}>
          {m.topPlatos.slice(0, 5).map((t) => (
            <li key={t.plato.id}>
              <IlustracionPlato colores={t.plato.colores} semilla={t.plato.id} tamano={40} />
              <span className={styles.topTexto}>
                <strong>{t.plato.nombre}</strong>
                <span className={styles.topBarra}>
                  <span data-top="" style={{ width: `${(t.cantidad / maxTop) * 100}%` }} />
                </span>
              </span>
              <span className={styles.topNumeros}>
                <strong className="num">{t.cantidad}</strong>
                <small className="num">{bs(t.ventasBs)}</small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section data-tarjeta="" className={`${styles.tarjeta} ${styles.alertas}`}>
        <div className={styles.tarjetaCabecera}>
          <h2>Atención</h2>
        </div>
        {m.porAgotarse.length === 0 && m.pendientes === 0 && (
          <p className={styles.nota}>Todo en orden por ahora.</p>
        )}
        {m.pendientes > 0 && (
          <Link href="/negocio/pedidos" className={`${styles.alerta} ${styles.alertaSol}`}>
            <Icono nombre="campana" tamano={18} />
            <span>
              <strong>{m.pendientes} pedidos esperan tu respuesta.</strong> Acéptalos para separar las
              porciones.
            </span>
          </Link>
        )}
        {m.porAgotarse.map((p) => (
          <div key={p.id} className={styles.alerta}>
            <Icono nombre="fuego" tamano={18} />
            <span>
              <strong>{p.nombre}</strong>: quedan {p.porcionesDisp}.
            </span>
            <button
              className="btn btn-borde btn-chico"
              onClick={() => demo.actualizarPlato(p.id, { porcionesTotal: p.porcionesTotal + 10 })}
            >
              +10 porciones
            </button>
          </div>
        ))}
        <div className={styles.pasesResumen}>
          <Icono nombre="pase" tamano={18} />
          <span>
            <strong className="num">{m.pasesActivos}</strong> pases activos ·{" "}
            <strong className="num">{bs(m.ingresoPasesBs)}</strong> asegurados esta semana
          </span>
        </div>
      </section>
    </div>
  );
}
