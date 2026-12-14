"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { IlustracionPlato } from "@/components/ui/IlustracionPlato";
import { paseActivo } from "@/domain/operaciones";
import { precioPase } from "@/domain/precios";
import { CATEGORIAS, type Categoria } from "@/domain/tipos";
import { bs } from "@/lib/formato";
import { EASE, entrar, Flip, gsap, MOVIMIENTO_COMPLETO, SplitText, useGSAP } from "@/lib/gsap";
import { useDemo } from "@/store/demo";
import { TarjetaRestaurante } from "./TarjetaRestaurante";
import styles from "./cliente.module.css";

function saludo(hora: string) {
  const h = Number(hora.slice(0, 2));
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export function Inicio() {
  const { estado, usuario } = useDemo();
  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const estadoFlip = useRef<Flip.FlipState | null>(null);

  const visibles = useMemo(() => {
    const t = texto.trim().toLowerCase();
    return estado.restaurantes.filter(
      (r) =>
        (!categoria || r.categoria === categoria) &&
        (!t ||
          r.nombre.toLowerCase().includes(t) ||
          r.zona.toLowerCase().includes(t) ||
          r.etiquetas.some((e) => e.toLowerCase().includes(t)) ||
          r.platos.some((p) => p.nombre.toLowerCase().includes(t))),
    );
  }, [estado.restaurantes, texto, categoria]);
  const populares = [...estado.restaurantes]
    .sort((a, b) => b.rating * b.resenas - a.rating * a.resenas)
    .slice(0, 4);
  const misPases = estado.pases.filter((p) => p.usuarioId === usuario.id);
  const paseMasBarato = Math.min(
    ...estado.restaurantes.map((r) =>
      precioPase(r.platos.find((p) => p.id === r.platoDefectoId)?.precioBs ?? 30, "semanal"),
    ),
  );

  const filtrar = (cambio: () => void) => {
    estadoFlip.current = Flip.getState("[data-grilla] [data-tarjeta]");
    cambio();
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_COMPLETO, () => {
        const titulo = SplitText.create("[data-saludo]", { type: "words", mask: "words" });
        gsap.from(titulo.words, { yPercent: 110, stagger: 0.06, duration: 1, ease: EASE.entrada });
        entrar("[data-entra]", {
          y: 24,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: EASE.entrada,
          delay: 0.15,
        });
        entrar("[data-categoria]", {
          y: 14,
          opacity: 0,
          scale: 0.9,
          stagger: 0.04,
          duration: 0.6,
          ease: EASE.rebote,
          delay: 0.3,
        });
        entrar("[data-tarjeta]", {
          y: 50,
          opacity: 0,
          stagger: 0.07,
          duration: 1,
          ease: EASE.entrada,
          delay: 0.35,
        });
        gsap.to("[data-plato-promo]", { rotation: 360, duration: 40, ease: "none", repeat: -1 });
        return () => titulo.revert();
      });
    },
    { scope: raiz },
  );

  // Al filtrar, las tarjetas se reacomodan con Flip en lugar de saltar.
  useGSAP(
    () => {
      if (!estadoFlip.current) return;
      Flip.from(estadoFlip.current, {
        targets: "[data-grilla] [data-tarjeta]",
        duration: 0.7,
        ease: "power3.inOut",
        absolute: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
      });
      estadoFlip.current = null;
    },
    { scope: raiz, dependencies: [texto, categoria] },
  );

  return (
    <div ref={raiz} className={styles.pagina}>
      <section className={styles.saludo}>
        <p data-entra="" className={styles.sobre}>
          {saludo(estado.reloj.hora)}, {usuario.nombre.split(" ")[0]}
        </p>
        <h1 data-saludo="">¿Dónde almuerzas hoy?</h1>
      </section>

      <label data-entra="" className={`${styles.buscador} vidrio`}>
        <Icono nombre="buscar" />
        <span className="sr-only">Buscar</span>
        <input
          value={texto}
          onChange={(e) => filtrar(() => setTexto(e.target.value))}
          placeholder="Silpancho, Sopocachi, vegetariano…"
          type="search"
        />
      </label>

      <div className={styles.categorias} role="group" aria-label="Categorías">
        <button
          data-categoria=""
          className={`${styles.categoria} ${categoria === null ? styles.categoriaActiva : ""}`}
          onClick={() => filtrar(() => setCategoria(null))}
          aria-pressed={categoria === null}
        >
          Todos
        </button>
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            data-categoria=""
            className={`${styles.categoria} ${categoria === c.id ? styles.categoriaActiva : ""}`}
            onClick={() => filtrar(() => setCategoria(categoria === c.id ? null : c.id))}
            aria-pressed={categoria === c.id}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {!texto && !categoria && (
        <>
          <Link
            href={misPases.length ? "/app/pase" : `/app/restaurante/${populares[0].id}?pase=1`}
            data-entra=""
            className={styles.promo}
          >
            <div className={styles.promoTexto}>
              <span className={styles.promoEtiqueta}>{misPases.length ? "Tu semana" : "Pase semanal"}</span>
              <h2>{misPases.length ? "Tu almuerzo ya está reservado" : "5 almuerzos, una sola vez"}</h2>
              <p>
                {misPases.length
                  ? "Elige el plato de cada día antes de la hora límite."
                  : `Desde ${bs(paseMasBarato)} a la semana. Tu porción reservada de lunes a viernes.`}
              </p>
              <span className={`${styles.promoBoton} vidrio`}>
                {misPases.length ? "Ver mi semana" : "Conocer el pase"} <Icono nombre="flecha" tamano={16} />
              </span>
            </div>
            <div data-plato-promo="" className={styles.promoPlato} aria-hidden="true">
              <IlustracionPlato colores={populares[0].platos[0].colores} semilla="promo" tamano="100%" />
            </div>
          </Link>

          <section className={styles.seccion}>
            <div className={styles.seccionCabecera}>
              <h2>Los favoritos de La Paz</h2>
            </div>
            <div className={styles.carrusel}>
              {populares.map((r) => (
                <TarjetaRestaurante
                  key={r.id}
                  r={r}
                  ancha
                  tienePase={!!paseActivo(estado, usuario.id, r.id)}
                />
              ))}
            </div>
          </section>
        </>
      )}

      <section className={styles.seccion}>
        <div className={styles.seccionCabecera}>
          <h2>{texto || categoria ? `${visibles.length} resultados` : "Todos los restaurantes"}</h2>
          <span className={styles.meta}>
            {estado.restaurantes.filter((r) => r.abierto).length} abiertos ahora
          </span>
        </div>
        <div data-grilla="" className={styles.grilla}>
          {visibles.map((r) => (
            <TarjetaRestaurante key={r.id} r={r} tienePase={!!paseActivo(estado, usuario.id, r.id)} />
          ))}
        </div>
        {visibles.length === 0 && (
          <p className={styles.vacio}>No encontramos nada con “{texto}”. Prueba con un plato o una zona.</p>
        )}
      </section>
    </div>
  );
}
