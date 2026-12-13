import type { CSSProperties } from "react";

// Sol de la marca: disco amarillo con contorno y 8 rayos redondeados.
//
// Cada movimiento vive en su propia capa para que las animaciones no se pisen:
//   [data-sol]    entrada (subir, aparecer)
//   [data-giro]   giro corto al pasar el mouse
//   [data-rayos]  giro continuo o ligado al scroll
//   [data-disco]  escala del disco
// Todas las rotaciones y escalas usan `svgOrigin: "60 60"` (ver SOL_CENTRO),
// el centro exacto del dibujo, en lugar de transform-origin de CSS.

export const SOL_CENTRO = "60 60";

const CENTRO = 60;
const RAYOS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 - Math.PI / 2; // empieza arriba, sentido horario
  const p = (r: number) => [CENTRO + r * Math.cos(a), CENTRO + r * Math.sin(a)].map((n) => +n.toFixed(2));
  const [x1, y1] = p(36);
  const [x2, y2] = p(52);
  return `M${x1} ${y1}L${x2} ${y2}`;
});

interface Props {
  tamano?: number | string;
  tono?: "claro" | "oscuro";
  titulo?: string;
  className?: string;
  style?: CSSProperties;
}

export function Isotipo({ tamano = 40, tono = "claro", titulo, className, style }: Props) {
  const trazo = tono === "oscuro" ? "var(--sol)" : "var(--tinta)";
  return (
    <svg
      viewBox="0 0 120 120"
      width={tamano}
      height={tamano}
      className={className}
      style={{ overflow: "visible", ...style }}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      data-isotipo=""
    >
      <g data-sol="">
        <g data-giro="">
          <g data-rayos="" stroke={trazo} strokeWidth="6.5" strokeLinecap="round" fill="none">
            {RAYOS.map((d, i) => (
              <path key={i} d={d} data-rayo="" />
            ))}
          </g>
        </g>
        <circle data-disco="" cx="60" cy="60" r="24" fill="var(--sol)" />
        {tono === "claro" && (
          <circle data-contorno="" cx="60" cy="60" r="24" fill="none" stroke={trazo} strokeWidth="3.5" />
        )}
      </g>
    </svg>
  );
}
