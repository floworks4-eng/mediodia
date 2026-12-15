import type { TipoPase } from "./tipos";

/** Descuentos sobre el precio del almuerzo suelto (hipótesis de la especificación). */
export const DESCUENTO: Record<TipoPase, number> = { semanal: 0.1, mensual: 0.15 };

/** Almuerzos que incluye cada pase. */
export const ALMUERZOS: Record<TipoPase, number> = { semanal: 5, mensual: 20 };

/** Comisión de la plataforma por modelo (hipótesis, RN12). */
export const COMISION = { suelto: 0.1, semanal: 0.08, mensual: 0.06 } as const;

const redondear = (n: number) => Math.round(n * 100) / 100;

export function precioPase(precioAlmuerzoBs: number, tipo: TipoPase, descuento = DESCUENTO[tipo]): number {
  return redondear(precioAlmuerzoBs * ALMUERZOS[tipo] * (1 - descuento));
}

export function precioPorAlmuerzo(precioAlmuerzoBs: number, tipo: TipoPase, descuento?: number): number {
  return redondear(precioPase(precioAlmuerzoBs, tipo, descuento) / ALMUERZOS[tipo]);
}

export function ahorro(precioAlmuerzoBs: number, tipo: TipoPase, descuento?: number): number {
  return redondear(precioAlmuerzoBs * ALMUERZOS[tipo] - precioPase(precioAlmuerzoBs, tipo, descuento));
}

export function totalPedido(precioBs: number, cantidad: number, costoEntregaBs = 0): number {
  return redondear(precioBs * cantidad + costoEntregaBs);
}

export function comision(baseBs: number, modelo: keyof typeof COMISION): number {
  return redondear(baseBs * COMISION[modelo]);
}
