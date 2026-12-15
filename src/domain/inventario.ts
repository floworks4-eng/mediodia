import type { Plato, Resultado } from "./tipos";

/**
 * Descuenta porciones sin permitir sobreventa (RN1).
 * Equivale a: UPDATE plato SET disp = disp - n WHERE disp >= n AND agotado = 0.
 * Es pura: devuelve un plato nuevo o un error, nunca deja porciones negativas.
 */
export function descontarPorciones(plato: Plato, n: number): Resultado<Plato> {
  if (!Number.isInteger(n) || n <= 0) return { ok: false, error: "Cantidad inválida" };
  if (plato.agotado) return { ok: false, error: `${plato.nombre} está agotado` };
  if (plato.porcionesDisp < n) {
    return { ok: false, error: `Solo quedan ${plato.porcionesDisp} porciones de ${plato.nombre}` };
  }
  const porcionesDisp = plato.porcionesDisp - n;
  return { ok: true, valor: { ...plato, porcionesDisp, agotado: porcionesDisp === 0 } };
}

export function devolverPorciones(plato: Plato, n: number): Plato {
  const porcionesDisp = Math.min(plato.porcionesTotal, plato.porcionesDisp + n);
  return { ...plato, porcionesDisp, agotado: porcionesDisp === 0 ? plato.agotado : false };
}

export function porcentajeVendido(plato: Plato): number {
  if (plato.porcionesTotal === 0) return 0;
  return Math.round(((plato.porcionesTotal - plato.porcionesDisp) / plato.porcionesTotal) * 100);
}
