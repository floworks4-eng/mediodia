"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { paseActivo } from "@/domain/operaciones";
import { precioPase } from "@/domain/precios";
import { DIAS } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, Flip, gsap, MOVIMIENTO_COMPLETO, useGSAP, entrar } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import styles from "./app.module.css";

type Filtro = { zona: string; entrega: boolean };

export function Catalogo() {
  const { estado, usuario } = useDemo();
  const [filtro, setFiltro] = useState<Filtro>({ zona: "Todas", entrega: false });
  const raiz = useRef<HTMLDivElement>(null);
  const estadoFlip = useRef<Flip.FlipState | null>(null);

  const zonas = ["Todas", ...new Set(estado.restaurantes.map((r) => r.zona))];
  const visibles = useMemo(
    () =>
      estado.restaurantes.filter(
        (r) => (filtro.zona === "Todas" || r.zona === filtro.zona) && (!filtro.entrega || r.aceptaEntrega),
      ),
    [estado.restaurantes, filtro],
  );

  const cambiar = (nuevo: Partial<Filtro>) => {
    estadoFlip.current = Flip.getState("[data-tarjeta-rest]");
    setFiltro((f) => ({ ...f, ...nuevo }));
  };

  // Entrada inicial escalonada.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        entrar("[data-entra]", { y: 24, opacity: 0, stagger: 0.06, duration: 0.8, ease: EASE.entrada });
        entrar("[data-tarjeta-rest]", {
          y: 60,
          opacity: 0,
          rotateX: -12,
          stagger: 0.08,
          duration: 1,
          ease: EASE.entrada,
          delay: 0.15,
        });
        entrar("[data-porciones]", {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.2,
          ease: EASE.suave,
          delay: 0.5,
          stagger: 0.08,
        });
      });
    },
    { scope: raiz },
  );

  // Al filtrar, las tarjetas se reacomodan con Flip en lugar de saltar.
  useGSAP(
    () => {
      if (!estadoFlip.current) return;
      Flip.from(estadoFlip.current, {
        targets: "[data-tarjeta-rest]",
        duration: 0.7,
        ease: "power3.inOut",
        absolute: true,
        scale: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6 }),
      });
      estadoFlip.current = null;
    },
    { scope: raiz, dependencies: [filtro] },
  );

  return (
    <div ref={raiz} className={styles.pagina}>
      <header className={styles.paginaCabecera}>
        <p data-entra="" className={styles.sobretitulo}>
          {DIAS[estado.reloj.dia]} · Hola, {usuario.nombre.split(" ")[0]}
        </p>
        <h1 data-entra="">Menús de hoy</h1>
        <p data-entra="" className={styles.bajada}>
          Reserva antes de que se acabe. Los precios incluyen sopa, segundo y refresco.
        </p>
      </header>

      <div data-entra="" className={styles.filtros} role="group" aria-label="Filtros">
        {zonas.map((z) => (
          <button
            key={z}
            className={`${styles.filtro} ${filtro.zona === z ? styles.filtroActivo : ""}`}
            onClick={() => cambiar({ zona: z })}
            aria-pressed={filtro.zona === z}
          >
            {z}
          </button>
        ))}
        <button
          className={`${styles.filtro} ${filtro.entrega ? styles.filtroActivo : ""}`}
          onClick={() => cambiar({ entrega: !filtro.entrega })}
          aria-pressed={filtro.entrega}
        >
          Con entrega
        </button>
      </div>

      <div className={styles.grillaRest}>
        {visibles.map((r) => {
          const total = r.platos.reduce((s, p) => s + p.porcionesTotal, 0);
          const disp = r.platos.reduce((s, p) => s + p.porcionesDisp, 0);
          const vendido = total ? Math.round(((total - disp) / total) * 100) : 0;
          const desde = Math.min(...r.platos.map((p) => p.precioBs));
          const tienePase = paseActivo(estado, usuario.id, r.id);
          return (
            <Link
              key={r.id}
              href={`/menus/${r.id}`}
              data-tarjeta-rest=""
              data-flip-id={r.id}
              className={styles.tarjetaRest}
            >
              <div className={styles.tarjetaRestCabecera}>
                <span className={styles.zona}>{r.zona}</span>
                {tienePase ? (
                  <span className="pastilla" data-estado="confirmado">
                    Tu pase activo
                  </span>
                ) : (
                  <span className={styles.hlp}>Elige hasta {r.hlp}</span>
                )}
              </div>
              <h2>{r.nombre}</h2>
              <p className={styles.descripcion}>{r.descripcion}</p>
              <ul className={styles.platosMini}>
                {r.platos.map((p) => (
                  <li key={p.id} className={p.agotado ? styles.agotado : undefined}>
                    <span>{p.nombre}</span>
                    <span className="num">{p.agotado ? "Agotado" : `${p.porcionesDisp} disp.`}</span>
                  </li>
                ))}
              </ul>
              <div className={styles.barraPorciones} aria-label={`${vendido}% vendido`}>
                <span data-porciones="" style={{ width: `${Math.max(vendido, 3)}%` }} />
              </div>
              <div className={styles.tarjetaRestPie}>
                <span>
                  Desde <strong className="num">{bs(desde)}</strong>
                </span>
                <span className={styles.pasePrecio}>
                  Pase <strong className="num">{bs(precioPase(desde, "semanal"))}</strong>
                </span>
                <span className={styles.flecha} aria-hidden="true">
                  →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      {visibles.length === 0 && <p className={styles.vacio}>No hay restaurantes con ese filtro.</p>}
    </div>
  );
}
