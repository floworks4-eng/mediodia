import { useId } from "react";
import { generador, hash } from "@/lib/aleatorio";

/**
 * Plato visto desde arriba, dibujado con formas orgánicas a partir de los
 * colores del plato. Siempre sale igual para el mismo plato (semilla).
 */

type Punto = [number, number];

/** Redondeo a 2 decimales: el servidor y el navegador calculan senos con decimales distintos. */
const n = (x: number) => Math.round(x * 100) / 100;

function mancha(cx: number, cy: number, r: number, rnd: () => number, lados = 7): string {
  const pts: Punto[] = Array.from({ length: lados }, (_, i) => {
    const a = (i / lados) * Math.PI * 2 + rnd() * 0.5;
    const rad = r * (0.78 + rnd() * 0.36);
    return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
  });
  const medio = (a: Punto, b: Punto): Punto => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (p: Punto) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = `M${f(medio(pts[0], pts[1]))}`;
  for (let i = 1; i <= lados; i++) {
    const p = pts[i % lados];
    d += ` Q${f(p)} ${f(medio(p, pts[(i + 1) % lados]))}`;
  }
  return `${d}Z`;
}

interface Props {
  colores: string[];
  semilla: string;
  tamano?: number | string;
  className?: string;
}

export function IlustracionPlato({ colores, semilla, tamano = 120, className }: Props) {
  const id = useId().replace(/:/g, "");
  const rnd = generador(hash(semilla));
  const r = () => rnd.siguiente();
  const principales = colores.slice(0, 3);
  const guarnicion = colores.slice(3);
  const giro = r() * Math.PI * 2;
  const piezas = principales.map((color, i) => {
    const a = giro + (i / principales.length) * Math.PI * 2;
    const dist = principales.length === 1 ? 0 : 20 + r() * 6;
    const radio = [30, 24, 20][i];
    return {
      color,
      cx: n(100 + Math.cos(a) * dist),
      cy: n(100 + Math.sin(a) * dist),
      radio,
      d: mancha(100 + Math.cos(a) * dist, 100 + Math.sin(a) * dist, radio, r),
    };
  });
  const puntos = Array.from({ length: 12 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const dist = 18 + r() * 42;
    return {
      cx: n(100 + Math.cos(a) * dist),
      cy: n(100 + Math.sin(a) * dist),
      r: n(2 + r() * 3.5),
      color: guarnicion[i % Math.max(guarnicion.length, 1)] ?? "#6ba368",
    };
  });

  return (
    <svg viewBox="0 0 200 200" width={tamano} height={tamano} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`sombra-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="#000" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`borde-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9e4da" />
        </linearGradient>
      </defs>
      <ellipse cx="104" cy="110" rx="96" ry="92" fill={`url(#sombra-${id})`} />
      <circle cx="100" cy="100" r="90" fill={`url(#borde-${id})`} />
      <circle cx="100" cy="100" r="70" fill="#fffdf8" stroke="#ece6da" strokeWidth="1.5" />
      {piezas.map((p, i) => (
        <g key={i}>
          <path d={p.d} fill={p.color} />
          <ellipse
            cx={n(p.cx - p.radio * 0.3)}
            cy={n(p.cy - p.radio * 0.35)}
            rx={n(p.radio * 0.35)}
            ry={n(p.radio * 0.18)}
            fill="#fff"
            opacity="0.28"
          />
        </g>
      ))}
      {puntos.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.color} />
      ))}
      <path
        d="M38 70 A68 68 0 0 1 82 30"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}
