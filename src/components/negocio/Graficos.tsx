"use client";

import { useRef } from "react";
import { EASE, gsap, reducirMovimiento, useGSAP } from "@/lib/gsap";
import styles from "./negocio.module.css";

// Gráficos en SVG con animaciones de GSAP. Sin librerías de gráficos.

interface Dato {
  etiqueta: string;
  valor: number;
}

/** Barras verticales que crecen desde abajo; la última se resalta en amarillo. */
export function Barras({
  datos,
  formato,
  alto = 180,
}: {
  datos: Dato[];
  formato: (n: number) => string;
  alto?: number;
}) {
  const raiz = useRef<HTMLDivElement>(null);
  const maximo = Math.max(1, ...datos.map((d) => d.valor));
  const firma = datos.map((d) => d.valor).join();

  useGSAP(
    () => {
      if (reducirMovimiento()) return;
      gsap.fromTo(
        "[data-barra]",
        { scaleY: 0 },
        { scaleY: 1, transformOrigin: "50% 100%", duration: 1, stagger: 0.06, ease: EASE.entrada },
      );
    },
    { scope: raiz, dependencies: [firma] },
  );

  return (
    <div ref={raiz} className={styles.barras} style={{ height: alto }}>
      {datos.map((d, i) => (
        <div key={d.etiqueta} className={styles.barraCol}>
          <span className={`${styles.barraValor} num`}>{d.valor ? formato(d.valor) : ""}</span>
          <span
            data-barra=""
            className={`${styles.barra} ${i === datos.length - 1 ? styles.barraUltima : ""}`}
            style={{ height: `${Math.max(2, (d.valor / maximo) * 100)}%` }}
          />
          <span className={styles.barraEtiqueta}>{d.etiqueta}</span>
        </div>
      ))}
    </div>
  );
}

/** Línea con área: la línea se dibuja y el área aparece después. */
export function Linea({ datos, formato }: { datos: Dato[]; formato: (n: number) => string }) {
  const raiz = useRef<HTMLDivElement>(null);
  const ancho = 600;
  const alto = 180;
  const pad = 18;
  const maximo = Math.max(1, ...datos.map((d) => d.valor)) * 1.15;
  const puntos = datos.map((d, i) => [
    pad + (i / Math.max(1, datos.length - 1)) * (ancho - pad * 2),
    alto - pad - (d.valor / maximo) * (alto - pad * 2),
  ]);
  const camino = puntos
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = puntos[i - 1];
      const cx = (px + x) / 2;
      return `C${cx} ${py} ${cx} ${y} ${x} ${y}`;
    })
    .join(" ");
  const area = `${camino} L${puntos.at(-1)![0]} ${alto} L${puntos[0][0]} ${alto} Z`;
  const firma = datos.map((d) => d.valor).join();

  useGSAP(
    () => {
      if (reducirMovimiento()) return;
      const tl = gsap.timeline();
      tl.fromTo("[data-linea]", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.4, ease: EASE.suave })
        .fromTo("[data-area]", { opacity: 0 }, { opacity: 1, duration: 0.8 }, "-=0.6")
        .fromTo(
          "[data-punto]",
          { scale: 0 },
          { scale: 1, transformOrigin: "50% 50%", stagger: 0.06, duration: 0.4, ease: EASE.rebote },
          "-=0.9",
        );
    },
    { scope: raiz, dependencies: [firma] },
  );

  return (
    <div ref={raiz} className={styles.linea}>
      <svg viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="area-ventas" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffb400" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ffb400" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path data-area="" d={area} fill="url(#area-ventas)" />
        <path
          data-linea=""
          d={camino}
          fill="none"
          stroke="#111"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className={styles.lineaPuntos}>
        {datos.map((d, i) => (
          <span
            key={d.etiqueta}
            className={styles.lineaPunto}
            style={{ left: `${(puntos[i][0] / ancho) * 100}%`, top: `${(puntos[i][1] / alto) * 100}%` }}
          >
            <i data-punto="" className={i === datos.length - 1 ? styles.puntoHoy : undefined} />
            <small className="num">{formato(d.valor)}</small>
          </span>
        ))}
      </div>
      <div className={styles.lineaEtiquetas}>
        {datos.map((d) => (
          <span key={d.etiqueta}>{d.etiqueta}</span>
        ))}
      </div>
    </div>
  );
}

/** Anillo de progreso (por ejemplo, porciones vendidas sobre preparadas). */
export function Anillo({ valor, total, etiqueta }: { valor: number; total: number; etiqueta: string }) {
  const raiz = useRef<HTMLDivElement>(null);
  const pct = total ? Math.round((valor / total) * 100) : 0;
  useGSAP(
    () => {
      if (reducirMovimiento()) {
        gsap.set("[data-anillo]", { drawSVG: `${pct}%` });
        return;
      }
      gsap.fromTo(
        "[data-anillo]",
        { drawSVG: "0%" },
        { drawSVG: `${pct}%`, duration: 1.4, ease: EASE.suave },
      );
    },
    { scope: raiz, dependencies: [pct] },
  );
  return (
    <div ref={raiz} className={styles.anillo}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="none" stroke="#efece5" strokeWidth="12" />
        <circle
          data-anillo=""
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke="#ffb400"
          strokeWidth="12"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className={styles.anilloTexto}>
        <strong className="num">{pct}%</strong>
        <small>{etiqueta}</small>
      </div>
    </div>
  );
}

/** Dona de dos o más partes (por ejemplo, QR frente a efectivo). */
export function Dona({ partes }: { partes: { etiqueta: string; valor: number; color: string }[] }) {
  const raiz = useRef<HTMLDivElement>(null);
  const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
  // Inicio y fin de cada segmento en % (suma acumulada sin variables mutables).
  const segmentos = partes.map((p, i) => {
    const antes = partes.slice(0, i).reduce((s, x) => s + x.valor, 0);
    return { ...p, inicio: (antes / total) * 100, fin: ((antes + p.valor) / total) * 100 };
  });
  const firma = partes.map((p) => p.valor).join();
  useGSAP(
    () => {
      gsap.utils.toArray<SVGCircleElement>("[data-segmento]").forEach((el, i) => {
        const s = segmentos[i];
        if (reducirMovimiento()) {
          gsap.set(el, { drawSVG: `${s.inicio}% ${s.fin}%` });
          return;
        }
        gsap.fromTo(
          el,
          { drawSVG: `${s.inicio}% ${s.inicio}%` },
          { drawSVG: `${s.inicio}% ${s.fin}%`, duration: 1.2, delay: i * 0.2, ease: EASE.suave },
        );
      });
    },
    { scope: raiz, dependencies: [firma] },
  );
  return (
    <div ref={raiz} className={styles.dona}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="none" stroke="#efece5" strokeWidth="16" />
        {segmentos.map((s) => (
          <circle
            key={s.etiqueta}
            data-segmento=""
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke={s.color}
            strokeWidth="16"
            transform="rotate(-90 60 60)"
          />
        ))}
      </svg>
      <ul className={styles.leyenda}>
        {partes.map((p) => (
          <li key={p.etiqueta}>
            <i style={{ background: p.color }} />
            {p.etiqueta}
            <strong className="num">{Math.round((p.valor / total) * 100)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
